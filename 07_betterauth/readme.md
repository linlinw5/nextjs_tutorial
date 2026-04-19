[← 返回首页](../readme.md)

# 第七章 - Session 认证：Better Auth + Drizzle + SQLite

上一章用 JWT 手工实现了双 Token 机制，前端需要感知 token 过期、手动刷新、处理并发。这一章换一种思路——用 [Better Auth](https://better-auth.com) 接管认证，后端引入真实数据库（SQLite + Drizzle ORM），前端代码反而更简单。

> 示例代码：[codes](codes)

## 目录

1. [Session 认证 vs JWT：两种思路的对比](#1-session-认证-vs-jwt两种思路的对比)
2. [后端：首次启动的三步初始化](#2-后端首次启动的三步初始化)
3. [后端：项目结构](#3-后端项目结构)
4. [后端：数据库初始化（client.ts + schema.ts）](#4-后端数据库初始化clientts--schemats)
5. [后端：Better Auth 配置（auth.ts）](#5-后端better-auth-配置authts)
6. [后端：Fastify 桥接（routes/auth.ts）](#6-后端fastify-桥接routesauthts)
7. [后端：自定义受保护路由（/api/me）](#7-后端自定义受保护路由apime)
8. [后端：自动 Seed 测试数据](#8-后端自动-seed-测试数据)
9. [用 REST Client 测试接口](#9-用-rest-client-测试接口)
10. [前端：rewrite 代理](#10-前端rewrite-代理)
11. [前端：登录页面](#11-前端登录页面)
12. [前端：Dashboard 页面](#12-前端dashboard-页面)

---

## 1. Session 认证 vs JWT：两种思路的对比

JWT 是无状态的：token 里编码了用户信息，服务端不需要查数据库，只需验签。代价是"撤销困难"——token 签发后无法作废，只能等它自然过期；另一个代价是前端需要主动感知过期并刷新。

Session 认证是有状态的：服务端把 session 存在数据库，发给客户端一个不透明的 `session_token`（随机字符串）。每次请求服务端拿着这个 token 去数据库查，找到就放行，找不到就拒绝。

|              | JWT（第六章）                  | Session（本章）        |
| ------------ | ------------------------------ | ---------------------- |
| 服务端存储   | 不存任何状态                   | 存 session 记录        |
| Token 撤销   | 无法撤销，等过期               | 删数据库记录即可       |
| 前端感知过期 | 需要（401 → 刷新 → 重试）      | 不需要，服务端自动续期 |
| 前端复杂度   | 较高（`fetchWithAuth` 等逻辑） | 低（普通 fetch）       |

**和前端分离是否兼容？** 完全兼容。session token 同样放在 httpOnly Cookie 里，前端发请求时浏览器自动携带，体感和 JWT Cookie 完全一样。不适合 session 的场景是原生 App（没有浏览器 Cookie 管理）和多后端微服务（需要各服务独立验证）。

---

## 2. 后端：首次启动的三步初始化

在首次运行之前，需要按顺序执行三条命令：

```bash
cd codes/backend
npm install

# 第一步：生成 schema.ts，由@better-auth/cli 根据 db/auth.ts的配置自动生成schema，这里的schema不需要手写
npm run db:generate-schema

# 第二步：根据 schema.ts 在数据库里建表
npm run db:push

# 第三步：启动服务（app.ts自动写入测试用户）
npm run dev
```

**第一步：`db:generate-schema`**

```bash
npx @better-auth/cli generate --config src/db/auth.ts --output src/db/schema.ts
```

Better Auth 的四张数据库表（`user`、`session`、`account`、`verification`）有严格的字段要求，官方提供了 CLI 工具根据你的 `auth.ts` 配置自动生成对应的 Drizzle schema。生成的 `schema.ts` 比手写的更精确——包含正确的时间戳精度（`timestamp_ms`）、字段默认值、`$onUpdate` 钩子和索引。

**第二步：`db:push`**

```bash
drizzle-kit push
```

Drizzle Kit 读取 `src/db/schema.ts` 和 `drizzle.config.ts`，连接 `data/db.sqlite`（不存在则自动创建），把 schema 里的表结构直接同步到数据库。这一步结束后，SQLite 数据库里就有了四张空表。

**第三步：`npm run dev`**

服务启动时会自动执行 `seedUsers()`，检测 `user` 表是否为空，为空则写入两个测试用户：

- `admin@example.com` / `password`
- `jack@example.com` / `cisco123`

之后每次 `npm run dev` 都不会重复写入（表不为空则直接跳过）。

前端单独启动：

```bash
cd codes/frontend
npm install
npm run dev
```

后端跑在 `http://localhost:4000`，前端跑在 `http://localhost:3000`。

---

## 3. 后端：项目结构

```
codes/backend/
├── src/
│   ├── app.ts              # 入口：插件注册、seed、启动服务器
│   ├── db/
│   │   ├── client.ts       # SQLite 连接 + Drizzle 实例
│   │   ├── schema.ts       # 四张表的 Drizzle schema（CLI 生成）
│   │   ├── auth.ts         # Better Auth 实例配置
│   │   ├── seed.ts         # 写入测试用户的逻辑
│   │   └── index.ts        # barrel export
│   └── routes/
│       ├── index.ts        # barrel export
│       ├── home.ts         # GET / 和 GET /api/me
│       └── auth.ts         # Better Auth 的 Fastify 桥接路由
├── data/
│   └── db.sqlite           # SQLite 数据库文件（db:push 后自动生成）
├── drizzle.config.ts       # Drizzle Kit 配置
├── api_test.http           # REST Client 测试文件
└── package.json
```

核心依赖：

| 包               | 作用                            |
| ---------------- | ------------------------------- |
| `better-auth`    | 认证框架，处理 session 生命周期 |
| `drizzle-orm`    | TypeScript ORM，操作 SQLite     |
| `better-sqlite3` | SQLite 驱动                     |
| `drizzle-kit`    | schema 生成与数据库迁移工具     |
| `@fastify/cors`  | 跨域配置                        |
| `pino-pretty`    | 格式化日志输出                  |

---

## 4. 后端：数据库初始化（client.ts + schema.ts）

**`src/db/client.ts`** 负责创建 SQLite 连接和 Drizzle 实例：

```ts
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

const sqlite = new Database("./data/db.sqlite");
export const db = drizzle(sqlite, { schema });
```

数据库文件放在项目根目录的 `data/db.sqlite`，由 `db:push` 自动创建。

**`src/db/schema.ts`** 由 `db:generate-schema` 生成，包含四张表：

- `user` — 用户基本信息（id、name、email、emailVerified）
- `session` — 登录会话（token、expiresAt、userId 外键）
- `account` — 登录方式（本章只用 email/password，OAuth 时也用这张表）
- `verification` — 邮件验证码等（本章未使用）

生成的 schema 有几个值得关注的细节：

```ts
// timestamp_ms：毫秒精度，Better Auth 内部用毫秒时间戳
createdAt: integer("created_at", { mode: "timestamp_ms" })
  .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
  .notNull(),

// $onUpdate：每次行更新时自动刷新 updatedAt
updatedAt: integer("updated_at", { mode: "timestamp_ms" })
  .$onUpdate(() => new Date())
  .notNull(),

// 索引：加速按 userId 查询 session 和 account
(table) => [index("session_userId_idx").on(table.userId)],
```

---

## 5. 后端：Better Auth 配置（auth.ts）

```ts
// src/db/auth.ts
export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
  },
  secret: "dev-secret-change-in-production-must-be-32-chars",
  baseURL: "http://localhost:4000",
  trustedOrigins: ["http://localhost:3000"],
});
```

几个配置说明：

**`drizzleAdapter`**：Better Auth 通过这个 adapter 把内部的数据库操作（查用户、建 session、删 session）代理给 Drizzle。`schema` 字段告诉 adapter 哪个 Drizzle 表对应哪个 Better Auth 实体。

**`emailAndPassword.enabled`**：默认关闭，必须显式开启才能使用邮箱/密码登录。Better Auth 还支持 OAuth、Magic Link、OTP 等，每种登录方式都需要单独配置。

**`secret`**：用于签名 session token，生产环境至少 32 字符，可以用 `npx auth secret` 或 `openssl rand -base64 32` 生成。

**`trustedOrigins`**：Better Auth 对 POST 请求做 CSRF 保护，会校验 `Origin` 头是否在白名单里。`http://localhost:3000` 是前端地址，必须列入。来自其他 origin 的 POST 请求会被拒绝，返回 `MISSING_OR_NULL_ORIGIN` 错误。

---

## 6. 后端：Fastify 桥接（routes/auth.ts）

Better Auth 暴露的是 Web 标准的 `handler` 函数，接收 Web API `Request`，返回 Web API `Response`。Fastify 使用的是 Node.js 原生的请求/响应对象，需要手动桥接：

```ts
// src/routes/auth.ts
fastify.route({
  method: ["GET", "POST"],
  url: "/api/auth/*",
  async handler(request, reply) {
    request.log.debug({ method: request.method, url: request.url }, "[auth] incoming request");
    request.log.debug({ cookie: request.headers.cookie }, "[auth] request cookies");

    try {
      const url = new URL(request.url, `http://${request.headers.host}`);

      // 把 Fastify request 转成 Web API Request
      const req = new Request(url.toString(), {
        method: request.method,
        headers: fromNodeHeaders(request.headers),
        ...(request.body ? { body: JSON.stringify(request.body) } : {}),
      });

      const response = await auth.handler(req);

      request.log.debug({ status: response.status }, "[auth] better-auth response status");

      // 把 Web API Response 转回 Fastify reply
      reply.status(response.status);
      response.headers.forEach((value, key) => {
        if (key.toLowerCase() === "set-cookie") {
          request.log.debug({ cookie: value }, "[auth] setting response cookie");
        }
        reply.header(key, value);
      });

      return reply.send(response.body ? await response.text() : null);
    } catch (error) {
      fastify.log.error(error, "[auth] handler error");
      return reply.status(500).send({ error: "Internal authentication error" });
    }
  },
});
```

`fromNodeHeaders` 是 Better Auth 提供的工具函数（来自 `better-auth/node`），负责把 Node.js 的 headers 对象转换成 Web API 标准的 `Headers` 对象。Node.js 里同名 header 可能是字符串数组，`fromNodeHeaders` 处理了这个边界情况。

这条路由用 `*` 通配符接管所有 `/api/auth/` 下的路径，Better Auth 内部根据具体路径分发处理。

---

## 7. 后端：自定义受保护路由（/api/me）

```ts
// src/routes/home.ts
fastify.get("/api/me", async (request, reply) => {
  request.log.debug({ cookie: request.headers.cookie }, "[me] request cookies");

  const session = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });

  if (!session) {
    request.log.debug("[me] no valid session found");
    return reply.status(401).send({ error: "Unauthorized" });
  }

  request.log.debug({ userId: session.user.id, email: session.user.email }, "[me] session valid");
  return reply.send(session);
});
```

这个路由展示了在**自定义 Fastify 路由里做鉴权**的标准写法：用 `auth.api.getSession()` 在服务端验证 session，成功则返回数据，失败则返回 401。

和直接调用 Better Auth 内置的 `GET /api/auth/get-session` 的区别：

|          | `GET /api/auth/get-session` | `GET /api/me`                  |
| -------- | --------------------------- | ------------------------------ |
| 由谁处理 | Better Auth 内部            | 你自己的 Fastify handler       |
| 返回格式 | Better Auth 固定格式        | 你定义                         |
| 适合场景 | 前端直接取 session 信息     | 在返回前加入业务逻辑、权限判断 |

---

## 8. 后端：自动 Seed 测试数据

```ts
// src/db/seed.ts
export async function seedUsers() {
  const existing = await db.select().from(user);
  if (existing.length > 0) return;

  for (const u of TEST_USERS) {
    await auth.api.signUpEmail({ body: u });
    console.log(`[seed] created ${u.email}`);
  }
}
```

seed 通过 Better Auth 的服务端 API `auth.api.signUpEmail()` 创建用户，而不是直接向数据库插入明文数据。原因是密码需要经过 Better Auth 的哈希处理才能存储，直接插明文密码会导致登录验证失败。

`seedUsers` 在 `app.ts` 的 `main()` 里被调用，每次服务启动时自动执行，但只在第一次（表为空时）真正写入数据。

---

## 9. 用 REST Client 测试接口

项目根目录提供了 `api_test.http`，需要 VS Code 安装 [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) 扩展。

REST Client 内置 cookie jar，登录后 `Set-Cookie` 里的 session token 会自动保存，后续请求自动携带，行为和浏览器完全一样。

**测试流程：**

1. **Sign in**：点击 `POST /api/auth/sign-in/email`，成功后 cookie jar 自动存入 `better-auth.session_token`
2. **Get session**：点击 `GET /api/auth/get-session`，可以看到当前 session 和用户信息
3. **Get me**：点击 `GET /api/me`，这是自定义受保护路由，同样返回 session 数据
4. **Sign out**：点击 `POST /api/auth/sign-out`，session 从数据库删除
5. **再次 Get session**：应返回 `null`（session 已不存在）

**关于 `Origin` 头**：所有 POST 请求都带了 `Origin: http://localhost:3000`，这是 Better Auth 的 CSRF 保护要求。GET 请求只读，不需要；POST 请求会修改服务器状态（创建/删除 session），必须提供并且必须在 `trustedOrigins` 白名单里。

观察后端终端的 pino 日志，可以看到每个请求携带的 cookie、Better Auth 返回的 status 以及 Set-Cookie 的写回过程。

---

## 10. 前端：rewrite 代理

```ts
// codes/frontend/next.config.ts
const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination: "http://localhost:4000/api/auth/:path*",
      },
    ];
  },
};
```

rewrite 运行在 Next.js 服务端（Node.js 进程），不是浏览器。浏览器发出的 `fetch("/api/auth/sign-in/email")` 到达 Next.js 后被转发给 Fastify，浏览器全程只看到 `localhost:3000`。

这解决了两个问题：**跨域**（服务端转发无 CORS 限制）和 **cookie 同源**（浏览器认为 cookie 属于 `localhost:3000`，后续请求自动携带）。

前端代码里没有任何 Better Auth 的 SDK 引用——它完全不知道后端用了什么认证框架，只看到 `/api/auth/*` 这些路径，就像普通的 REST API。

---

## 11. 前端：登录页面

```tsx
// codes/frontend/app/page.tsx
async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();
  setLoading(true);

  try {
    const res = await fetch("/api/auth/sign-in/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(form), // { email, password }
    });

    if (res.ok) {
      router.replace("/dashboard");
    } else {
      const data = await res.json();
      setError(data.message ?? "Login failed");
    }
  } catch {
    setError("Network error");
  } finally {
    setLoading(false);
  }
}
```

和第六章相比，没有任何特殊的 auth 封装，就是普通的 `fetch`。登录成功后 `router.replace("/dashboard")`——用 `replace` 而不是 `push`，使登录后按后退键不会回到登录页。

---

## 12. 前端：Dashboard 页面

```tsx
// codes/frontend/app/dashboard/page.tsx
async function fetchSession() {
  try {
    const res = await fetch("/api/auth/get-session", {
      credentials: "include",
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.session) {
        setUser(data.user); // { id, name, email }
        setStatus("ok");
      } else {
        setStatus("unauth");
        router.replace("/");
      }
    } else {
      setStatus("unauth");
      router.replace("/");
    }
  } catch {
    setStatus("unauth");
    router.replace("/");
  }
}
```

和第六章的 dashboard 对比，最明显的区别是**没有 `fetchWithAuth`**。不需要检测 401、不需要刷新 token、不需要重试——Better Auth 在服务端自动管理 session 续期，前端只需要一次普通的 GET 请求。

`GET /api/auth/get-session` 的响应结构：

```json
{
  "session": {
    "id": "...",
    "token": "...",
    "expiresAt": "...",
    "userId": "..."
  },
  "user": {
    "id": "...",
    "name": "Admin",
    "email": "admin@example.com"
  }
}
```

`data?.session` 为 `null` 时表示未登录或 session 已过期，重定向到登录页。

退出登录调用 `POST /api/auth/sign-out`，Better Auth 收到后从数据库删除对应的 session 记录，之后即使客户端还持有 cookie，服务端也查不到对应 session，等同于立即失效——这是 session 认证相比 JWT 的显著优势。
