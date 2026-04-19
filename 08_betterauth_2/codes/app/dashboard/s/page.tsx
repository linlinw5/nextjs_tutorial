import Link from "next/link";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ServerLogoutButton } from "./logout-button";

// 服务端组件 Dashboard：auth.api.getSession() 直接读数据库，零网络请求
export default async function ServerDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/login/s");
  }

  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-green-500">Server Component</p>
        <h1 className="mb-4 text-2xl font-semibold">Dashboard</h1>

        <p className="mb-6 text-sm text-gray-600">
          Welcome,{" "}
          <span className="font-medium text-gray-900">{session.user.name}</span>{" "}
          <span className="text-gray-400">({session.user.email})</span>
        </p>

        <div className="mb-6 rounded-lg bg-green-50 p-4 text-xs text-gray-500">
          <p className="font-medium text-gray-700 mb-1">Session read server-side</p>
          <p>auth.api.getSession() → direct DB query, no HTTP request</p>
          <p className="mt-1">Session ID: {session.session.id.slice(0, 16)}…</p>
          <p>Expires: {new Date(session.session.expiresAt).toLocaleString()}</p>
        </div>

        <div className="flex gap-2">
          <ServerLogoutButton />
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
