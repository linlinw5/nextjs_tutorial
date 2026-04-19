import Link from "next/link";

export default function IndexPage() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="mb-2 text-2xl font-semibold">Better Auth — Next.js 全栈演示</h1>
        <p className="mb-8 text-sm text-gray-500">对比客户端与服务端两种认证处理方式</p>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-blue-500">Client Component</p>
            <Link
              href="/login/c"
              className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700 hover:bg-blue-100"
            >
              Login (Client)
            </Link>
            <Link
              href="/dashboard/c"
              className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700 hover:bg-blue-100"
            >
              Dashboard (Client)
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-green-500">Server Component</p>
            <Link
              href="/login/s"
              className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 hover:bg-green-100"
            >
              Login (Server)
            </Link>
            <Link
              href="/dashboard/s"
              className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 hover:bg-green-100"
            >
              Dashboard (Server)
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
