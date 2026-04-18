import Link from "next/link";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav className="bg-indigo-800 text-white flex gap-6 px-8 py-4">
        <Link href="/" className="hover:text-gray-300">
          Home
        </Link>
        <Link href="/about" className="hover:text-gray-300">
          About
        </Link>
        <Link href="/blogs" className="hover:text-gray-300">
          Blogs
        </Link>
        <Link href="/login" className="ml-auto hover:text-gray-300">
          Login
        </Link>
      </nav>
      <main className="max-w-5xl mx-auto px-8 py-8">{children}</main>
    </>
  );
}
