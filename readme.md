# Next.js 系列 —— 从 React 到全栈

学 Next.js，容易走进一个误区：把它当成"React 的升级版"来学，用同样的方式写组件，只是换了个框架。这样学完，你能跑起来项目，却很难说清楚服务端组件和客户端组件的本质区别，也不知道 Server Action 到底在解决什么问题，更不清楚什么时候该用缓存、什么时候该让缓存失效。

这本教程的出发点不一样。它从"客户端渲染"和"服务端渲染"这两种模式入手，先让你亲手用客户端组件写一遍完整的博客增删改查，再用服务端组件重写同样的功能——对比之下，两种模式的差异和各自的取舍就会变得非常清晰，不再是抽象的概念。

每一章都围绕同一个博客案例展开，知识点不是孤立的：API 在第二章建好，第三章的客户端组件去调用它，第四章的服务端组件换了种方式调用它，第五章在第四章的基础上补上错误处理和加载状态。你始终在做同一件事，只是每一章都在用更好的方式做它。

---

## 目录

- [第一阶段：Next.js 基础（第 1–2 章）](#第一阶段nextjs-基础)
- [第二阶段：渲染模式（第 3–5 章）](#第二阶段渲染模式)
- [后续计划](#后续计划)

---

## 第一阶段：Next.js 基础

理解 Next.js，先要理解它做了什么：用文件系统替代路由配置，用约定好的文件名（`page.tsx`、`layout.tsx`、`route.ts`）赋予不同功能。这个阶段用两章把这套基础规则讲清楚，后面所有章节都建立在它之上。

---

### 第 1 章：路由与布局（[`01_getting_start`](./01_getting_start/readme.md)）

用一个个人博客网站演示 Next.js 的文件系统路由，把"文件夹即路由"这个核心规则从简单到复杂走一遍。最后用 Route Groups 解决"同层级页面需要完全不同的顶层 layout"这个看似绕不过去的问题。

- 文件系统路由：`app/about/page.tsx` → `/about`，不需要任何路由配置
- `layout.tsx`：包裹 `page.tsx` 的共享 UI，跨页面跳转时不重新渲染
- 动态路由 `[id]`：方括号文件夹，通过 `await params` 读取动态片段
- 嵌套 layout：影响范围由所在目录决定，外层不动，内层独立
- `next/link`：客户端导航，避免整页刷新，自动预加载链接目标
- Route Groups `(name)`：括号文件夹，不参与 URL，解决同层级多套 layout 并存的问题

---

### 第 2 章：API Route（[`02_api_route`](./02_api_route/readme.md)）

Next.js 不只是前端框架，它允许在同一个项目里写后端 API。这一章用 Route Handler 实现一套完整的博客 CRUD，数据库用 SQLite + Drizzle ORM，入参校验用 Zod。这套 API 会一直被后续章节复用。

- Route Handler：`route.ts` 文件，export 函数名即 HTTP 方法（`GET`、`POST`、`PUT`、`DELETE`）
- Drizzle ORM：用 `schema.ts` 描述表结构，TypeScript 类型自动推断，不需要手写接口
- `db/` 目录分层：`schema.ts` 定义结构、`client.ts` 管理连接、`blogs.ts` 集中增删改查
- Zod 运行时校验：TypeScript 类型只在编译期存在，API 入口必须对外来数据做运行时验证
- HTTP 语义：201 Created / 204 No Content / 400 Bad Request / 404 Not Found 各自的用法

---

## 第二阶段：渲染模式

Next.js 最核心的概念是"服务端组件"和"客户端组件"——但这两种模式各自的特点和适用场景，很难从文档里直接读懂。这个阶段的策略是：先用客户端组件完整做一遍，再用服务端组件重做一遍，对比看差异。

---

### 第 3 章：客户端渲染（[`03_client_rendering`](./03_client_rendering/readme.md)）

用 `"use client"` + `useEffect` + `useState` 实现博客的完整增删改查。这是最接近"普通 React"的写法——先渲染空壳，挂载后异步获取数据，数据回来再触发重渲染。这种模式你会熟悉，也会感受到它的繁琐，为下一章做铺垫。

- `"use client"`：客户端组件的声明方式，Next.js 里所有组件默认是服务端组件
- `useEffect` + `useState` 数据获取：固定套路，先空壳后填充
- `useParams()`：客户端组件读取动态路由参数的方式
- 手动 loading 状态：`if (loading) return <Spinner />`
- `useRouter().push()`：客户端组件里的编程式导航

---

### 第 4 章：服务端渲染（[`04_server_rendering`](./04_server_rendering/readme.md)）

用服务端组件重写第三章的博客增删改查。代码量明显更少：组件函数加 `async`，数据直接在函数体里 `await`，拿到数据才渲染，一步到位。`loading.tsx` 和 `error.tsx` 自动接管加载和错误状态，不再需要手动维护。

- `async` 组件：服务端组件可以直接 `await`，数据准备好了才渲染
- `await params`：服务端组件读取路由参数的方式，Next.js 16 中 `params` 是 Promise
- Server Action：带 `"use server"` 指令的 async 函数，传给 `<form action={...}>`，在服务器上处理表单提交
- `defaultValue`：非受控表单的预填充，替代受控组件的 `value` + `onChange`
- `loading.tsx`：基于 React Suspense，服务端组件 `await` 期间自动显示
- `error.tsx`：错误边界，服务端组件 `throw` 时自动接管，必须是客户端组件
- `notFound()`：语义化的 404 处理，比 `throw new Error` 更准确
- 服务端 fetch 必须用绝对路径：Node.js 环境没有"当前域名"的概念

---

### 第 5 章：Server Action 进阶（[`05_server_rendering_2`](./05_server_rendering_2/readme.md)）

第四章的 Server Action 有两个缺陷：提交期间没有任何反馈，请求失败时也没有错误提示。这一章用 `useActionState` 解决这两个问题，同时通过三个递进的 Action 模式展示 `useActionState` 从简单到复杂的完整用法。

- `useActionState`：React 19 的 hook，让 Server Action 的返回值能渲染到页面上
- `ActionState` 类型设计：`status: "error" | "success" | "confirm" | null` + 可选 `message`
- `prevState` 参数：Server Action 新签名的第一个参数，大多数时候只是占位——但 `deleteAction` 用它实现了二次确认
- 三种 Action 模式：① 只返回错误、成功由服务端 `redirect`；② 成功和失败都返回状态、前端 `useEffect` 延迟跳转；③ 读取 `prevState` 实现二次确认
- `isPending`：`useActionState` 第三个返回值，Action 执行期间为 `true`，用于禁用按钮和切换文字
- `actions.ts` + `types.ts`：文件级 `"use server"` 只能导出 async 函数，常量和类型必须放到独立文件
- `revalidatePath`：数据变更后主动通知 Next.js 缓存失效，只在 Server Action 和 Route Handler 里有效

---

## 后续计划

前五章覆盖了 Next.js 的路由、API、客户端渲染、服务端渲染和 Server Action。接下来的章节将进入认证体系，这是真实应用里不可绕过的部分：

**第 6 章：自定义 JWT（Fastify 后端）**

用 Fastify 搭建一个独立的认证服务，实现 login/logout API 和 JWT 签发。Next.js 端读取 cookie 里的 token、在 middleware 里做验证、在服务端组件里读取用户信息。这一章展示的是"Next.js 作为前端/BFF、后端认证独立部署"的真实项目架构。

**第 7 章：BetterAuth**

手写 JWT 的过程暴露了认证的复杂性：token 刷新、会话管理、安全的 cookie 配置等等。BetterAuth 是一个现代的 TypeScript 认证库，把这些细节封装好。对比前一章的手写方案，能清晰感受到生产级认证库解决了哪些问题。

**第 8 章：middleware（proxy.ts）**

请求到达页面之前的拦截层。检查 token、未登录重定向、根据用户角色决定能访问哪些路由——这些逻辑放在 middleware 里，一处控制所有路由，不需要每个页面单独处理。

**其他**

- **缓存深入**：`revalidateTag`、按时间过期的 ISR、`generateStaticParams` 静态预生成——第五章只触及了缓存的冰山一角
- **Metadata API**：`generateMetadata`，SEO 标签的正确处理方式
- **部署**：Vercel 一键部署 vs 自托管 Docker，从本地到生产的最后一步

---

## 许可

本文档及相关代码以 MIT 协议发布。

Author: Linlin Wang

Contact: wanglinlin.cn@gmail.com
