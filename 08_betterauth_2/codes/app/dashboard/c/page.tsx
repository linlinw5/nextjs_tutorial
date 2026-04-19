"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

type Session = {
  user: { id: string; name: string; email: string };
  session: { id: string; expiresAt: Date };
};

// 客户端组件 Dashboard：用 authClient.getSession() 在浏览器端检查 session
// 先渲染 loading，再 fetch，有短暂的空白期
export default function ClientDashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "unauth">("loading");

  useEffect(() => {
    authClient.getSession().then(({ data, error }) => {
      if (error || !data?.session) {
        setStatus("unauth");
        router.replace("/login/c");
      } else {
        setSession(data as Session);
        setStatus("ok");
      }
    });
  }, [router]);

  async function handleLogout() {
    await authClient.signOut();
    router.replace("/login/c");
  }

  if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-400 text-sm">Loading…</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-blue-500">Client Component</p>
        <h1 className="mb-4 text-2xl font-semibold">Dashboard</h1>

        <p className="mb-6 text-sm text-gray-600">
          Welcome,{" "}
          <span className="font-medium text-gray-900">{session?.user.name}</span>{" "}
          <span className="text-gray-400">({session?.user.email})</span>
        </p>

        <div className="mb-6 rounded-lg bg-blue-50 p-4 text-xs text-gray-500">
          <p className="font-medium text-gray-700 mb-1">Session fetched client-side</p>
          <p>authClient.getSession() → GET /api/auth/get-session</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleLogout}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
          >
            Logout
          </button>
          <Link
            href="/"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
          >
            返回首页
          </Link>
        </div>
      </div>
    </main>
  );
}
