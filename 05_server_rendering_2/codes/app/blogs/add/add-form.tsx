"use client";

import { useActionState } from "react";
import { createAction } from "@/app/blogs/actions";
import { initialState } from "@/app/blogs/types";

export function AddForm() {
  const [state, action, isPending] = useActionState(createAction, initialState);
  return (
    <form action={action} className="bg-white rounded-xl p-8 shadow-sm border border-indigo-100 space-y-5">
      {state.status === "error" && (
        <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {state.message}
        </p>
      )}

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
        disabled={isPending}
        className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isPending ? "Creating..." : "Create Blog"}
      </button>
    </form>
  );
}
