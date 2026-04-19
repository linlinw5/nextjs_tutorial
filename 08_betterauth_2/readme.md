# 第八章：Better Auth + Next.js 全栈一体化

## 本章目标

第七章用 Fastify 做后端，Next.js 做前端，两者分开部署。  
本章把认证逻辑直接放进 Next.js，形成**前后端一体化**的架构。

本章额外提供四个对比页面，让你同时感受两种处理方式的差异：

| 路由 | 渲染方式 | 登录/Session 处理 |
|------|---------|-----------------|
| `/login/c` | Client Component | `authClient.signIn.email()` 在浏览器发起请求 |
| `/login/s` | Server Component + Server Action | `auth.api.signInEmail()` 在服务端执行 |
| `/dashboard/c` | Client Component | `authClient.getSession()` → HTTP fetch |
| `/dashboard/s` | Server Component | `auth.api.getSession()` → 直接查数据库 |

---

## 1. 与第七章的架构对比

| 维度 | 第七章（分离架构） | 本章（全栈架构） |
|------|------------------|----------------|
| Auth 服务 | Fastify 独立进程（端口 4000） | Next.js Route Handler（同进程） |
| CORS | 需要 `@fastify/cors` | 不需要（同源） |
| Cookie 传递 | 需要 `credentials: "include"` + rewrites 代理 | 自动（同源） |
| `trustedOrigins` | 需要配置（CSRF 保护） | 不需要 |
| 路由保护 | 客户端 redirect（有闪屏） | `proxy.ts` 服务端拦截（无闪屏） |

---

## 2. 第一次启动顺序

```bash
# 第一步：把 schema.ts 同步到数据库（建表）
npm run db:push

# 第二步：插入测试用户
npm run db:seed

# 第三步：启动开发服务器
npm run dev
```

**db:push**：读取 `db/schema.ts`，对比当前 SQLite 文件，执行建表 SQL。底层是 `drizzle-kit push`，适合开发阶段快速同步，不生成迁移文件。

**db:seed**：运行 `db/seed.ts`，调用 `auth.api.signUpEmail()` 创建两个测试账号。脚本先查 user 表，有记录则跳过，保证幂等。

> 与第七章不同：Fastify 可以在 `app.ts` 启动流程里自动调 seed。Next.js 没有启动钩子，seed 改为手动运行的独立脚本。

**db:generate-schema**（可选）：用 `@better-auth/cli generate` 重新生成 `db/schema.ts`。只有在修改了 Better Auth 配置（如新增 plugin）后才需要运行。

---

## 3. 项目结构

```
codes/
  app/
    api/auth/[...all]/
      route.ts            # Better Auth Route Handler（3 行）
    login/
      page.tsx            # redirect → /login/s
      c/page.tsx          # 客户端组件登录
      s/page.tsx          # 服务端组件登录（Server Action）
    dashboard/
      page.tsx            # redirect → /dashboard/s
      c/page.tsx          # 客户端组件 Dashboard
      s/page.tsx          # 服务端组件 Dashboard
      s/logout-button.tsx # 客户端注销按钮（Server Component 无法用 onClick）
    layout.tsx
    globals.css
    page.tsx              # 导航首页，链接到四个对比页面
  db/
    client.ts             # SQLite 连接 + Drizzle 实例
    schema.ts             # Better Auth 生成的表结构
    seed.ts               # 测试用户初始化脚本
  lib/
    auth.ts               # Better Auth 服务端配置（含 nextCookies plugin）
    auth-client.ts        # 客户端 authClient
  proxy.ts                # 路由保护（Next.js 16 原 middleware.ts）
  drizzle.config.ts
```

---

## 4. Better Auth 配置（lib/auth.ts）

```ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db/client";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "sqlite", schema: { ... } }),
  emailAndPassword: { enabled: true },
  secret: "dev-secret-change-in-production-must-be-32-chars",
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  plugins: [nextCookies()],
});
```

对比第七章：
- **去掉 `trustedOrigins`**：同源访问无需 CSRF 白名单
- **新增 `nextCookies()` plugin**：让 Server Action 中调用 `auth.api.*` 时能自动写入 cookie（见第 7 节）

---

## 5. Route Handler（app/api/auth/[...all]/route.ts）

```ts
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth);
```

`toNextJsHandler` 把 `auth.handler` 包装成 Next.js Route Handler 格式，一行搞定所有 Better Auth 内置端点：

- `POST /api/auth/sign-in/email`
- `GET  /api/auth/get-session`
- `POST /api/auth/sign-out`
- …

路由 `[...all]` 是**捕获所有**（catch-all）写法，无论路径后面跟什么都会匹配到这个 route.ts。

对比第七章：第七章需要手动写 40 行的 Fastify 路由 + `fromNodeHeaders` 格式转换桥接代码。

---

## 6. proxy.ts — 路由级保护

```ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session) {
    return NextResponse.redirect(new URL("/login/s", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*"],
};
```

### proxy.ts 是什么

Next.js 16 把 `middleware.ts` 改名为 `proxy.ts`，函数名从 `middleware` 改为 `proxy`。功能不变：在页面渲染之前执行，可以重定向或改写请求。

`matcher` 控制哪些路径触发 proxy。这里保护 `/dashboard`、`/dashboard/c`、`/dashboard/s`，登录页和 API 路由不受影响。

### 为什么不只依赖客户端 redirect

| 保护方式 | 时机 | 效果 |
|---------|------|------|
| 客户端 `useEffect` 判断 | 页面 JS 执行后 | 有闪屏，用户会短暂看到页面内容 |
| Server Component 内 `redirect()` | 服务端渲染时 | 无闪屏，但仍需执行页面代码 |
| `proxy.ts` 拦截 | 请求到达服务器时 | 最快，页面代码完全不执行 |

实际项目通常 proxy.ts 和 Server Component 的 `redirect()` 双重保护。

---

## 7. 登录方式对比

### 方式一：客户端组件登录（/login/c）

```tsx
"use client";
import { authClient } from "@/lib/auth-client";

// 在浏览器中调用，走 POST /api/auth/sign-in/email
const { error } = await authClient.signIn.email({ email, password });
```

流程：浏览器 → `POST /api/auth/sign-in/email` → Route Handler → Better Auth → 写 DB → 返回 Set-Cookie → 浏览器存 cookie

### 方式二：服务端组件登录（/login/s）

```tsx
// Server Action，在服务端执行
async function handleSignIn(formData: FormData) {
  "use server";
  await auth.api.signInEmail({ body: { email, password } });
  // nextCookies plugin 自动把 Set-Cookie 写入响应
  redirect("/dashboard/s");
}

// Server Component，无 "use client"
export default async function ServerLoginPage() {
  return <form action={handleSignIn}>...</form>;
}
```

流程：表单提交 → Server Action（服务端）→ `auth.api.signInEmail()` → 写 DB → `nextCookies` plugin 通过 `next/headers` 写 cookie → `redirect()`

### 关键区别

| 维度 | 客户端登录 | 服务端登录 |
|------|----------|----------|
| 执行位置 | 浏览器 | 服务端 |
| 网络请求 | 浏览器发一次 HTTP 到 Route Handler | 无额外 HTTP，直接调 auth.api |
| 错误反馈 | `useState` 实时更新 | URL query param（`?error=1`）刷新显示 |
| JS 依赖 | 需要 JS | 理论上无 JS 也能提交表单 |
| Cookie 写入 | Route Handler 自动在响应中设置 | `nextCookies` plugin 通过 `next/headers` 写入 |

### nextCookies plugin 是什么

当你在 Server Action 中直接调用 `auth.api.*`（不经过 HTTP Route Handler），Better Auth 的响应头不会自动被浏览器接收。`nextCookies` plugin 在每次 auth API 调用结束后，把响应中的 `Set-Cookie` 取出，再通过 `cookies()` from `next/headers` 写进当前请求的响应。

```
auth.api.signInEmail()
  → Better Auth 生成 session，Set-Cookie 在内部响应头
  → nextCookies plugin after hook 拦截
  → cookies().set('better-auth.session_token', ...) via next/headers
  → 浏览器收到响应时带上 Set-Cookie
```

> 注意：`nextCookies` 在 Route Handler 上下文（`_flag === "router"`）会自动跳过，不会重复写 cookie，不影响 `/login/c` 的正常流程。

---

## 8. Session 读取方式对比

### 方式一：客户端组件（/dashboard/c）

```tsx
"use client";
import { authClient } from "@/lib/auth-client";

useEffect(() => {
  authClient.getSession().then(({ data }) => {
    // data.session, data.user
  });
}, []);
```

流程：页面先渲染（loading 状态）→ 浏览器发 `GET /api/auth/get-session` → 收到响应 → 更新状态

缺点：有 loading 状态，session 数据在客户端二次请求后才可用。

### 方式二：服务端组件（/dashboard/s）

```tsx
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export default async function ServerDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  // session 在服务端渲染时就已拿到，页面直接带数据返回
}
```

`headers()` 返回当前请求的 headers（含 Cookie），`auth.api.getSession` 从 cookie 里取 session token，直接查数据库验证——全程在服务端同一进程内，**零额外网络请求**。

### 为什么 Dashboard/s 要单独拆出 LogoutButton

Server Component 是 `async function`，不能用 `onClick` 等事件处理器。注销需要调用 `authClient.signOut()`（客户端操作），所以拆成一个独立的 `"use client"` 组件：

```tsx
// dashboard/s/logout-button.tsx
"use client";
export function ServerLogoutButton() {
  const router = useRouter();
  return <button onClick={async () => { await authClient.signOut(); router.replace("/login/s"); }}>Logout</button>;
}
```

---

## 9. authClient（lib/auth-client.ts）

```ts
import { createAuthClient } from "better-auth/client";

export const authClient = createAuthClient();
```

同源场景无需 `baseURL`，浏览器默认请求当前域。`authClient` 提供类型安全的方法：

```ts
await authClient.signIn.email({ email, password });  // 登录
await authClient.signOut();                           // 注销
const { data } = await authClient.getSession();      // 获取 session
```

对比第七章的裸 `fetch`：有 TypeScript 类型提示，不需要手动处理 `credentials: "include"`。

---

## 10. 测试流程

```bash
npm run dev
# 访问 http://localhost:3000
```

首页 `/` 提供四个入口的导航链接。建议按以下顺序体验：

1. 点 **Login (Client)** → `/login/c`，登录后到 `/dashboard/c`
   - 观察浏览器 Network 面板：登录时有一次 POST，进入 dashboard 时有一次 GET（fetch session）
2. 点 **Login (Server)** → `/login/s`，登录后到 `/dashboard/s`
   - 观察 Network 面板：登录时表单直接提交，进入 dashboard 时没有额外的 session fetch 请求
3. 未登录直接访问 `/dashboard/c` 或 `/dashboard/s` → `proxy.ts` 拦截，跳到 `/login/s`
4. 登录后访问 `/` → 首页（proxy.ts 不保护 `/`，session 不影响导航）

### 观察 Cookie

浏览器开发者工具 → Application → Cookies → `http://localhost:3000`：
- 任意方式登录后都能看到 `better-auth.session_token`（httpOnly，JS 无法读取）
- 注销后 cookie 消失

---

## 11. 何时选哪种模式

| 场景 | 推荐 |
|------|------|
| 需要实时错误反馈（密码错误立刻提示） | 客户端登录 |
| 追求极简，不依赖客户端 JS | 服务端登录（Server Action） |
| Dashboard 数据需要 SEO 或首屏直出 | 服务端 Dashboard |
| Dashboard 数据频繁变化，需要客户端轮询 | 客户端 Dashboard |
| 纯 Next.js 项目，没有其他后端 | 本章全栈架构 |
| 后端需要被移动端 / 第三方共用 | 第七章 Fastify 分离架构 |
