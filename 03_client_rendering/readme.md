[← 返回首页](../readme.md)

# 第三章 - Client Rendering：在 Next.js 里写客户端组件

Next.js 有一个反直觉的默认设定：**所有组件默认都在服务端运行**。

你可能会好奇——React 不是一个客户端渲染的技术吗？浏览器下载 JS，执行组件函数，把 DOM 渲染出来——这才是大家熟悉的 React 工作方式。

Next.js 换了一种思路。它把 React 组件搬到了服务器上执行：组件函数在服务器上跑，生成 HTML，直接发给浏览器。浏览器拿到的是现成的 HTML，不需要等 JS 加载完再渲染页面。这就是**服务端组件（Server Component）**。

服务端组件的好处很明显：首屏更快，SEO 更友好，还可以直接访问数据库（因为运行在服务器上）。代价是：`useState`、`useEffect`、事件处理这些依赖浏览器运行时的特性，在服务端组件里统统不能用。

那需要交互的页面怎么办？这就需要**客户端组件（Client Component）**——在文件顶部加上 `"use client"`，这个组件就回到了浏览器里运行，拿回了完整的 React 能力。

这一章先从大家熟悉的客户端渲染讲起，借这个机会回顾一下 React 最常用的几个 hooks。服务端组件留到第四章再深入。

本章的目标是在第二章的 Blog API 基础上，搭建一套完整的前端页面：列出所有博客、查看单篇详情、新增、编辑、删除。每个页面都是客户端组件，通过 `fetch` 调用上一章写好的 API，把数据渲染到页面上。

> 示例代码：[codes](codes)

运行方式：

```bash
cd codes
npm install
npm run dev
```

打开 http://localhost:3000/blogs 查看博客列表。

## 目录

1. ["use client"：这个指令做了什么](#1-use-client这个指令做了什么)
2. [什么时候需要 "use client"](#2-什么时候需要-use-client)
3. [用 useEffect + fetch 获取数据](#3-用-useeffect--fetch-获取数据)
4. [用 useParams 读取动态路由参数](#4-用-useparams-读取动态路由参数)
5. [受控表单与 useRouter 跳转](#5-受控表单与-userouter-跳转)
6. [编辑页：先加载再填充表单](#6-编辑页先加载再填充表单)
7. [加载状态与错误状态](#7-加载状态与错误状态)

---

## 1. "use client"：这个指令做了什么

在 Next.js 里，**所有组件默认都是服务端组件**。服务端组件在服务器上运行，不能使用浏览器 API，也不能使用 `useState`、`useEffect` 这类依赖浏览器运行时的 React hooks。

要让一个组件在浏览器里运行，需要在文件顶部加上：

```ts
"use client";
```

这个指令告诉 Next.js：**这个文件及它所有的子组件都在客户端运行**。加了这一行，React hooks、事件处理、浏览器 API 就全部可用了。

注意这是**文件级别**的声明，不是组件级别。一个文件要么全是客户端组件，要么全是服务端组件，没有混用。

---

## 2. 什么时候需要 "use client"

只要用到下面这些，就需要加 `"use client"`：

| 场景 | 典型 API |
|------|----------|
| 管理组件状态 | `useState`、`useReducer` |
| 副作用（数据获取、订阅） | `useEffect` |
| 读取路由信息 | `useParams`、`useRouter`、`useSearchParams` |
| 用户交互 | `onClick`、`onChange`、`onSubmit` |
| 浏览器 API | `localStorage`、`window`、`document` |

不需要上述功能的组件，优先保持服务端组件——服务端组件的性能更好，打包体积更小，第四章会详细介绍。

---

## 3. 用 useEffect + fetch 获取数据

客户端组件里获取数据的标准模式：在 `useEffect` 里发请求，把结果存到 `useState`。

```tsx
// app/blogs/page.tsx
"use client";

import { useEffect, useState } from "react";

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/blogs");
        const data = await res.json();
        setBlogs(data);
      } catch {
        // 处理错误
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []); // 空依赖数组 = 只在组件挂载时执行一次

  // ...
}
```

几个要点：

**`useEffect` 不能直接传 async 函数**。`useEffect` 的回调必须返回 `undefined` 或一个清理函数，而 async 函数返回 Promise。标准做法是在 `useEffect` 内部定义一个 async 函数，然后立刻调用它。

**`finally` 保证 loading 必然被关闭**。无论请求成功还是失败，`finally` 块都会执行，所以 loading 状态会被正确重置。如果只在成功时 `setLoading(false)`，失败时页面会永远停在 loading 状态。

**空依赖数组 `[]` 的含义**：这个 effect 只在组件第一次挂载时运行。如果依赖数组里有变量（比如 `[id]`），每次该变量变化时 effect 都会重新执行。

---

## 4. 用 useParams 读取动态路由参数

服务端组件和客户端组件读取动态路由参数的方式**完全不同**。

服务端组件没有 hooks，路由参数通过组件 props 传入，以 Promise 的形式提供，需要 `await`（见第一章）：

```tsx
// 服务端组件的写法
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
}
```

客户端组件不能 `await`——它是在浏览器里同步执行的。Next.js 为此提供了 `useParams` hook，可以直接读取当前 URL 里的动态参数：

```tsx
// app/blogs/[id]/page.tsx
"use client";

import { useParams } from "next/navigation";

export default function BlogDetailPage() {
  const { id } = useParams();
  // ...
}
```

注意 import 路径是 `"next/navigation"`，不是旧版本的 `"next/router"`。Next.js App Router 下的所有路由 hooks（`useParams`、`useRouter`、`useSearchParams`）都从 `next/navigation` 导入。

`id` 的值是字符串（URL 参数永远是字符串），传给 API 时注意类型：

```ts
fetch(`/api/blogs/${id}`)       // URL 里用字符串没问题
Number(id)                       // 需要数字时手动转换
```

动态路由参数读取到之后，作为 `useEffect` 的依赖，每次 `id` 变化（比如用户在不同博客之间切换）都会重新发请求：

```tsx
useEffect(() => {
  async function load() { /* ... */ }
  load();
}, [id]); // id 变化时重新加载
```

---

## 5. 受控表单与 useRouter 跳转

新增博客的表单用的是 React 的标准**受控组件**模式：用一个 state 对象统一管理所有字段，通过 `onChange` 保持同步。

```tsx
// app/blogs/add/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddBlogPage() {
  const router = useRouter();
  const [form, setForm] = useState({ title: "", content: "", author: "", date: "" });

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); // 阻止表单的默认提交行为（页面刷新）

    const res = await fetch("/api/blogs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      router.push("/blogs"); // 提交成功，跳转到列表页
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="title" value={form.title} onChange={handleChange} />
      {/* ... */}
    </form>
  );
}
```

**`handleChange` 的写法**：`e.target.name` 对应 input 的 `name` 属性，`e.target.value` 是用户输入的值。`{ ...prev, [e.target.name]: e.target.value }` 用展开运算符复制原有字段，只更新当前输入框对应的字段。这样四个字段可以共用一个 handler，不需要写四个 `setTitle`、`setAuthor`……

**`useRouter` 来自 `next/navigation`**，调用 `router.push("/blogs")` 执行客户端导航（不刷新页面），等同于点击了一个 `<Link href="/blogs">`。

---

## 6. 编辑页：先加载再填充表单

编辑页比新增页多一步：先把现有数据取回来，填充到表单里。

```tsx
// app/blogs/[id]/edit/page.tsx
"use client";

export default function EditBlogPage() {
  const { id } = useParams();
  const [form, setForm] = useState({ title: "", content: "", author: "", date: "" });
  const [loading, setLoading] = useState(true);

  // 第一步：加载现有数据，填充表单初始值
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/blogs/${id}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        setForm({ title: data.title, content: data.content, author: data.author, date: data.date });
      } catch {
        setError("Blog not found");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  // 第二步：提交时发 PUT 请求
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/blogs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) router.push(`/blogs/${id}`);
  }

  // ...
}
```

这里的 `useState` 初始值是空字符串，而不是 `undefined`，是为了让 input 一开始就是受控状态（有确定的值）。如果初始值是 `undefined`，input 会先是非受控的，数据加载后变成受控的，React 会报警告。

---

## 7. 加载状态与错误状态

客户端组件的异步数据没有"服务端等待"这个选项——组件必须先渲染，然后数据才到。所以加载和错误状态是客户端组件绕不开的内容。

常见的三段式结构：

```tsx
export default function SomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { /* 发请求 */ }, []);

  // 第一段：加载中
  if (loading) return <p>Loading...</p>;

  // 第二段：出错了
  if (error) return <p>{error}</p>;

  // 第三段：正常渲染
  return <div>{data.title}</div>;
}
```

**这是客户端渲染和服务端渲染最明显的区别**。服务端组件可以直接 `await` 数据，等数据到了再生成 HTML，用户看到的页面一开始就有内容。客户端组件必须自己管理 loading/error 状态，用户会先看到 loading 界面，再看到真正的内容。

Next.js 提供了 `loading.tsx` 和 `error.tsx` 来更优雅地处理这两种状态——但它们基于 React Suspense，和服务端组件配合才能发挥最大作用。第四章会详细介绍。
