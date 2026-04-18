import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BASE_URL } from "@/lib/config";

type Blog = {
  id: number;
  title: string;
  content: string;
  author: string;
  date: string;
};

async function updateAction(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;

  const res = await fetch(`${BASE_URL}/api/blogs/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: formData.get("title"),
      content: formData.get("content"),
      author: formData.get("author"),
      date: formData.get("date"),
    }),
  });
  if (res.ok) redirect(`/blogs/${id}`);
}

export default async function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetch(`${BASE_URL}/api/blogs/${id}`, { cache: "no-store" });

  if (res.status === 404) notFound();
  if (!res.ok) throw new Error("Failed to load blog");

  const blog: Blog = await res.json();

  return (
    <div className="min-h-screen bg-indigo-50 py-12">
      <div className="max-w-xl mx-auto px-6">
        <div className="mb-6">
          <Link href={`/blogs/${id}`} className="text-indigo-500 hover:text-indigo-700 text-sm">
            ← Back to blog
          </Link>
        </div>

        <h1 className="text-3xl font-bold text-indigo-900 mb-8">Edit Blog</h1>

        <form action={updateAction} className="bg-white rounded-xl p-8 shadow-sm border border-indigo-100 space-y-5">
          <input type="hidden" name="id" value={blog.id} />

          <div>
            <label className="block text-sm font-medium text-indigo-700 mb-1">Title</label>
            <input
              name="title"
              defaultValue={blog.title}
              required
              className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-indigo-700 mb-1">Author</label>
            <input
              name="author"
              defaultValue={blog.author}
              required
              className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-indigo-700 mb-1">Date</label>
            <input
              name="date"
              type="date"
              defaultValue={blog.date}
              required
              className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-indigo-700 mb-1">Content</label>
            <textarea
              name="content"
              defaultValue={blog.content}
              required
              rows={5}
              className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
          >
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}
