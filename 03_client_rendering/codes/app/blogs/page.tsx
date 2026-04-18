"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Blog = {
  id: number;
  title: string;
  content: string;
  author: string;
  date: string;
};

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        // Simulate network delay
        await new Promise((res) => setTimeout(res, 1000));
        const res = await fetch("/api/blogs");
        const data = await res.json();
        setBlogs(data);
      } catch {
        setError("Failed to load blogs");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-indigo-50 flex items-center justify-center">
        <p className="text-indigo-400">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-indigo-50 flex items-center justify-center">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-indigo-50 py-12">
      <div className="max-w-2xl mx-auto px-6">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-indigo-900">Blogs</h1>
          <Link href="/blogs/add" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm">
            + New Blog
          </Link>
        </div>

        {blogs.length === 0 ? (
          <p className="text-indigo-400 text-center py-16">No blogs yet.</p>
        ) : (
          <ul className="space-y-4">
            {blogs.map((blog) => (
              <li key={blog.id} className="bg-white rounded-xl p-6 shadow-sm border border-indigo-100">
                <Link href={`/blogs/${blog.id}`} className="group">
                  <h2 className="text-lg font-semibold text-indigo-800 group-hover:text-indigo-600 transition-colors">{blog.title}</h2>
                  <p className="text-sm text-indigo-400 mt-1">
                    {blog.author} · {blog.date}
                  </p>
                  <p className="text-gray-600 mt-2 text-sm line-clamp-2">{blog.content}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
