"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { updateAction } from "@/app/blogs/actions";
import { initialState } from "@/app/blogs/types";

type Blog = {
  id: number;
  title: string;
  content: string;
  author: string;
  date: string;
};

export function EditForm({ blog }: { blog: Blog }) {
  const router = useRouter();
  const [state, action, isPending] = useActionState(updateAction, initialState);

  useEffect(() => {
    // 前端根据server action的返回状态来决定是否重定向
    if (state.status === "success") {
      const timer = setTimeout(() => router.push(`/blogs/${blog.id}`), 1500);
      return () => clearTimeout(timer);
    }
  }, [state.status, blog.id, router]);

  return (
    <form action={action} className="bg-white rounded-xl p-8 shadow-sm border border-indigo-100 space-y-5">
      {state.status === "error" && (
        <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{state.message}</p>
      )}
      {state.status === "success" && (
        <p className="text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg px-3 py-2">{state.message}</p>
      )}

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
        disabled={isPending}
        className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isPending ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}
