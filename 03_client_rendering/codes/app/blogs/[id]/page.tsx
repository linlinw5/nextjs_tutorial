"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type Blog = {
  id: number;
  title: string;
  content: string;
  author: string;
  date: string;
};

export default function BlogDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        // Simulate network delay
        await new Promise((res) => setTimeout(res, 1000));
        const res = await fetch(`/api/blogs/${id}`);
        if (!res.ok) throw new Error("Blog not found");
        const data = await res.json();
        setBlog(data);
      } catch {
        setError("Blog not found");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function handleDelete() {
    if (!confirm("Delete this blog?")) return;
    setDeleting(true);

    try {
      const res = await fetch(`/api/blogs/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/blogs");
      } else {
        setDeleting(false);
      }
    } catch {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-indigo-50 flex items-center justify-center">
        <p className="text-indigo-400">Loading...</p>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-indigo-50 flex items-center justify-center">
        <p className="text-red-500">{error ?? "Blog not found"}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-indigo-50 py-12">
      <div className="max-w-2xl mx-auto px-6">
        <div className="mb-6">
          <Link href="/blogs" className="text-indigo-500 hover:text-indigo-700 text-sm">
            ← Back to blogs
          </Link>
        </div>

        <div className="bg-white rounded-xl p-8 shadow-sm border border-indigo-100">
          <h1 className="text-2xl font-bold text-indigo-900 mb-2">{blog.title}</h1>
          <p className="text-sm text-indigo-400 mb-6">
            {blog.author} · {blog.date}
          </p>
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{blog.content}</p>

          <div className="flex gap-3 mt-8">
            <Link
              href={`/blogs/${blog.id}/edit`}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm"
            >
              Edit
            </Link>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-100 text-red-600 px-4 py-2 rounded-lg hover:bg-red-200 transition-colors text-sm disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
