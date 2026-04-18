import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-indigo-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-indigo-900 mb-3">Blog App</h1>
        <p className="text-indigo-500 mb-8">Chapter 3 — Client Rendering</p>
        <Link
          href="/blogs"
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          View Blogs
        </Link>
      </div>
    </div>
  );
}
