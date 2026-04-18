import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="bg-white p-8 rounded-lg shadow w-96">
      <h1 className="text-2xl font-bold mb-6 text-center">Login</h1>
      <form className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input type="email" className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input type="password" className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
        </div>
        <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 text-sm">
          Login
        </button>
      </form>
      <p className="text-center text-sm text-gray-500 mt-4">
        No account?{" "}
        <Link href="/register" className="text-indigo-600 hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
}
