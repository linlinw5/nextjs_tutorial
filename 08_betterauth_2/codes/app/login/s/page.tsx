import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// Server Action：在服务端执行，auth.api.signInEmail 写入 session，
// nextCookies plugin 自动把 Set-Cookie 写入响应
async function handleSignIn(formData: FormData) {
  "use server";
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  let loginError = false;
  try {
    await auth.api.signInEmail({ body: { email, password } });
  } catch {
    loginError = true;
  }

  if (loginError) {
    redirect("/login/s?error=1");
  } else {
    redirect("/dashboard/s");
  }
}

// 服务端组件登录：整个页面在服务端渲染，无 JS 表单提交
export default async function ServerLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-green-500">Server Component</p>
        <h1 className="mb-6 text-2xl font-semibold">Sign in</h1>

        <form action={handleSignIn} className="flex flex-col gap-4">
          <input
            type="email"
            name="email"
            defaultValue="admin@example.com"
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="Email"
          />
          <input
            type="password"
            name="password"
            defaultValue="password123"
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="Password"
          />
          <button
            type="submit"
            className="rounded-lg bg-green-600 py-2 text-sm font-medium text-white hover:bg-green-700"
          >
            Sign in
          </button>
        </form>

        {error && <p className="mt-4 text-sm text-red-500">Invalid email or password</p>}
      </div>
    </main>
  );
}
