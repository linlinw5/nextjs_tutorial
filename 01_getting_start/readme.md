[← 返回首页](../readme.md)

# 第一章 - Getting Started：路由与布局

React 本身只是一个 UI 库，不管路由。Next.js 在它之上解决了"哪个 URL 显示哪个页面"这个问题——用文件系统代替路由配置表。本章的核心就是理解这套基于文件系统的路由机制。

本章提供两个案例：

- 案例一：[codes/demo01](codes/demo01) — 文件路由、动态路由、layout、`next/link`
- 案例二：[codes/demo02](codes/demo02) — Route Groups：解决多套 layout 并存的问题

## 目录

**案例一**

1. [初始化项目](#1-初始化项目)
2. [app 目录下的文件命名约定](#2-app-目录下的文件命名约定)
3. [新增一个页面](#3-新增一个页面)
4. [自定义 404 页面](#4-自定义-404-页面)
5. [next/link vs `<a>`](#5-nextlink-vs-a)
6. [layout：跨页面的共享 UI](#6-layout跨页面的共享-ui)
7. [动态路由](#7-动态路由)
8. [嵌套 layout](#8-嵌套-layout)

**案例二**

9. [遗留问题：登录页不应该有导航栏](#9-遗留问题登录页不应该有导航栏)
10. [Route Groups：多套并列的 layout](#10-route-groups多套并列的-layout)

---

## 案例一：个人博客网站

> 示例代码：[codes/demo01](codes/demo01)

运行方式：

```bash
cd codes/demo01
npm install
npm run dev
```

打开 http://localhost:3000 查看效果。

---

### 1. 初始化项目

```bash
npx create-next-app@latest my-app
```

按照提示选择 TypeScript + Tailwind CSS。生成的项目中，所有路由相关的代码都在 `app/` 目录下。

---

### 2. app 目录下的文件命名约定

Next.js 用特定的文件名来赋予不同的功能：

| 文件名          | 作用                                        |
| --------------- | ------------------------------------------- |
| `page.tsx`      | 定义一个可访问的页面                        |
| `layout.tsx`    | 包裹在 page 外的共享 UI（导航栏、侧边栏等） |
| `not-found.tsx` | 自定义 404 页面                             |
| `loading.tsx`   | 页面加载时的骨架屏（第四章再讲）            |
| `error.tsx`     | 页面出错时的兜底 UI（第四章再讲）           |

这些文件名是 Next.js 的约定，名字写错了就不会生效。

---

### 3. 新增一个页面

在 `app/` 下创建一个文件夹，并在里面放一个 `page.tsx`，就得到了一个新路由：

```
app/
  about/
    page.tsx    ← 访问 /about 看到这个页面
```

```tsx
// app/about/page.tsx
export default function AboutPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">About</h1>
      <p className="text-gray-600 leading-relaxed">A personal blog built with Next.js, documenting notes from learning Next.js.</p>
    </div>
  );
}
```

访问 http://localhost:3000/about，页面就出来了。没有路由配置文件，没有 `import`——文件夹即路由。

---

### 4. 自定义 404 页面

在 `app/` 下创建 `not-found.tsx`，就能替换默认的 404 页面：

```tsx
// app/not-found.tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="text-center py-20">
      <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
      <p className="text-gray-500 mb-8">Page not found</p>
      <Link href="/" className="text-blue-600 hover:underline">
        Back to home
      </Link>
    </div>
  );
}
```

访问任意不存在的 URL（比如 http://localhost:3000/xyz），会看到这个自定义的 404 页面。

---

### 5. next/link vs `<a>`

在页面之间跳转，不要用原生的 `<a>` 标签——用 Next.js 内置的 `<Link>` 组件：

```tsx
import Link from "next/link";

// ❌ 原生 <a>：触发整页刷新，所有 JS 重新加载，状态清空
<a href="/about">About</a>

// ✅ next/link：客户端导航，只更新变化的部分，共享 layout 不动
<Link href="/about">About</Link>
```

**为什么这很重要**

用 `<a>` 跳转，浏览器会重新请求 HTML、重新加载所有资源——体验上和普通网站没区别。`<Link>` 的客户端导航让跳转变得几乎无感知，导航栏等共享 UI 原地不动，只有内容区域更新。Next.js 还会在链接进入视口时自动预加载目标页面，点击时数据已经就位。

---

### 6. layout：跨页面的共享 UI

单独给每个页面写导航栏太繁琐，而且导航栏的状态（比如高亮项）会在跳转时丢失。`layout.tsx` 解决这个问题：它包裹在 `page.tsx` 外面，跳转时**不会重新渲染**。

```
app/
  layout.tsx   ← 根 layout，包裹所有页面
  page.tsx
  about/
    page.tsx
```

```tsx
// app/layout.tsx
import Link from "next/link";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/about">About</Link>
          <Link href="/blogs">Blogs</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
```

根 layout 必须包含 `<html>` 和 `<body>` 标签，这是 Next.js 的要求。`{children}` 就是当前路由对应的 `page.tsx`。

现在所有页面都有了导航栏，且跳转时导航栏不会重新渲染。

---

### 7. 动态路由

博客详情页的 URL 是 `/blogs/1`、`/blogs/2`……每篇文章不可能单独写一个文件。用方括号命名文件夹，就能创建动态路由：

```
app/
  blogs/
    [id]/
      page.tsx   ← 匹配 /blogs/1、/blogs/2、/blogs/任意值
```

首先准备数据，在项目根目录创建 `data/blogs.json`：

```json
[
  { "id": 1, "title": "title 1", "content": "...", "author": "Alice", "date": "2024-03-01" },
  { "id": 2, "title": "title 2", "content": "...", "author": "Bob", "date": "2024-03-05" }
]
```

然后在详情页读取 `params` 拿到动态片段：

```tsx
// app/blogs/[id]/page.tsx
import blogs from "@/data/blogs.json";
import { notFound } from "next/navigation";

export default async function BlogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const blog = blogs.find((b) => b.id === Number(id));

  if (!blog) notFound();

  return (
    <article>
      <h1>{blog.title}</h1>
      <p>
        {blog.author} · {blog.date}
      </p>
      <p>{blog.content}</p>
    </article>
  );
}
```

> **注意**：Next.js 16 中 `params` 是 `Promise`，必须 `await` 后才能读取里面的值。

`notFound()` 是 Next.js 内置函数，调用后会渲染最近的 `not-found.tsx`——这样不存在的博客 ID 也能得到正确处理，而不是崩溃。

---

### 8. 嵌套 layout

layout 可以嵌套。在 `blogs/` 目录下再加一个 `layout.tsx`，它只影响 `/blogs` 及其子路由：

```
app/
  layout.tsx          ← 根 layout（导航栏），包裹所有页面
  blogs/
    layout.tsx        ← blogs layout（侧边栏），只包裹 /blogs/*
    page.tsx          ← /blogs
    [id]/
      page.tsx        ← /blogs/1、/blogs/2……
```

```tsx
// app/blogs/layout.tsx
import Link from "next/link";
import blogs from "@/data/blogs.json";

export default function BlogsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-10">
      <aside className="w-64 shrink-0">
        <h2 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">All Posts</h2>
        <ul className="space-y-2">
          {blogs.map((blog) => (
            <li key={blog.id}>
              <Link href={`/blogs/${blog.id}`} className="text-sm text-blue-600 hover:underline line-clamp-2">
                {blog.title}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
      <div className="flex-1">{children}</div>
    </div>
  );
}
```

渲染层级如下：

```
RootLayout（导航栏）
  └── BlogsLayout（侧边栏）
        └── page.tsx（具体内容）
```

访问 `/blogs` 或 `/blogs/1`，都能看到侧边栏；访问 `/about`，只有导航栏，没有侧边栏。layout 的影响范围由它所在的目录决定。

---

## 案例二：Route Groups

> 示例代码：[codes/demo02](codes/demo02)

运行方式：

```bash
cd codes/demo02
npm install
npm run dev
```

---

### 9. 遗留问题：登录页不应该有导航栏

案例一的博客网站现在要加登录功能，新建 `/login/page.tsx`：

```
app/
  layout.tsx     ← 根 layout 里有导航栏
  login/
    page.tsx     ← 登录页
```

打开 http://localhost:3000/login，会看到——登录页顶部也有导航栏。

这不对。登录、注册这类页面通常是全屏居中的表单，不应该有主站导航栏。

**为什么不能直接解决**

目前导航栏在根 `layout.tsx` 里，它影响**所有**页面。要让登录页跳过它，只能把导航栏从根 layout 里移走。但如果移走了，其他页面也就没有导航栏了。

这就是矛盾所在：

- 主站页面（首页、关于、博客）需要导航栏
- 认证页面（登录、注册）不需要导航栏
- 两组页面在同一层级，却需要完全不同的顶层 layout

---

### 10. Route Groups：多套并列的 layout

Route Groups 用括号命名文件夹，例如 `(main)`、`(auth)`。括号告诉 Next.js：**这个文件夹只用来分组，不参与 URL 路径**。

```
app/
  layout.tsx          ← 根 layout，只保留 <html><body>，不放导航栏
  (main)/
    layout.tsx        ← 有导航栏的 layout
    page.tsx          ← /
    about/
      page.tsx        ← /about
    blogs/
      page.tsx        ← /blogs
      [id]/
        page.tsx      ← /blogs/1
  (auth)/
    layout.tsx        ← 无导航栏、全屏居中的 layout
    login/
      page.tsx        ← /login
    register/
      page.tsx        ← /register
```

注意 URL：访问 `/login` 而不是 `/auth/login`，括号里的名字不出现在地址栏里。

**根 layout**

根 layout 只保留 `<html>` 和 `<body>`，不放任何共享 UI：

```tsx
// app/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

**`(main)` layout**

包含导航栏，只影响主站页面：

```tsx
// app/(main)/layout.tsx
import Link from "next/link";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav>
        <Link href="/">Home</Link>
        <Link href="/about">About</Link>
        <Link href="/blogs">Blogs</Link>
        <Link href="/login">Login</Link>
      </nav>
      <main>{children}</main>
    </>
  );
}
```

**`(auth)` layout**

无导航栏，全屏居中，只影响认证页面：

```tsx
// app/(auth)/layout.tsx
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen flex items-center justify-center bg-gray-50">{children}</div>;
}
```

现在访问 `/login` 或 `/register`，只会看到居中的表单，没有导航栏。访问 `/` 或 `/blogs`，会看到导航栏。两组页面完全独立，互不干扰。

**什么时候必须用 Route Groups**

| 场景                                        | 需要 Route Groups？    |
| ------------------------------------------- | ---------------------- |
| 某些页面需要侧边栏，其他页面不需要          | 否，用嵌套 layout 就够 |
| 不同模块用同一个根 layout，只是分组整理代码 | 否，纯粹是组织目的     |
| **同一层级的页面需要完全不同的顶层 layout** | **是，这是唯一的解法** |

Route Groups 真正不可替代的场景就是最后一种：主站 vs 认证页、营销页 vs 后台管理页——它们并列存在，却需要截然不同的外壳。

---

## 小结

| 概念                  | 说明                                            |
| --------------------- | ----------------------------------------------- |
| 文件系统路由          | `app/about/page.tsx` → `/about`，文件夹即路由段 |
| `page.tsx`            | 定义可访问的页面，必须默认导出一个 React 组件   |
| `layout.tsx`          | 包裹 page，跨路由跳转时不重新渲染               |
| `not-found.tsx`       | 自定义 404，配合 `notFound()` 函数使用          |
| `next/link`           | 客户端导航，替代 `<a>`，避免整页刷新            |
| 动态路由 `[id]`       | 方括号文件夹，通过 `await params` 读取动态片段  |
| 嵌套 layout           | layout 影响范围 = 它所在目录及其所有子路由      |
| Route Groups `(name)` | 括号文件夹，不参与 URL，用于同层级多套 layout   |
