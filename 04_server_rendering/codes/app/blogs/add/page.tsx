import Link from "next/link";
import { redirect } from "next/navigation";
import { BASE_URL } from "@/lib/config";

async function createAction(formData: FormData) {
  "use server";

  const res = await fetch(`${BASE_URL}/api/blogs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: formData.get("title"),
      content: formData.get("content"),
      author: formData.get("author"),
      date: formData.get("date"),
    }),
  });
  if (res.ok) redirect("/blogs");
}

export default function AddBlogPage() {
  return (
    <div className="min-h-screen bg-indigo-50 py-12">
      <div className="max-w-xl mx-auto px-6">
        <div className="mb-6">
          <Link href="/blogs" className="text-indigo-500 hover:text-indigo-700 text-sm">
            ← Back to blogs
          </Link>
        </div>

        <h1 className="text-3xl font-bold text-indigo-900 mb-8">New Blog</h1>

        <form action={createAction} className="bg-white rounded-xl p-8 shadow-sm border border-indigo-100 space-y-5">
          <div>
            <label className="block text-sm font-medium text-indigo-700 mb-1">Title</label>
            <input
              name="title"
              required
              className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-indigo-700 mb-1">Author</label>
            <input
              name="author"
              required
              className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-indigo-700 mb-1">Date</label>
            <input
              name="date"
              type="date"
              required
              className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-indigo-700 mb-1">Content</label>
            <textarea
              name="content"
              required
              rows={5}
              className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
          >
            Create Blog
          </button>
        </form>
      </div>
    </div>
  );
}
