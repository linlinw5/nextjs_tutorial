"use client";

import { useActionState } from "react";
import { deleteAction } from "@/app/blogs/actions";
import { initialState } from "@/app/blogs/types";

export function DeleteForm({ id }: { id: number }) {
  const [state, action, isPending] = useActionState(deleteAction, initialState);
  const isConfirming = state.status === "confirm";

  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />

      <button
        type="submit"
        disabled={isPending}
        className={`px-4 py-2 rounded-lg transition-colors text-sm disabled:opacity-60 disabled:cursor-not-allowed ${
          isConfirming ? "bg-red-600 text-white hover:bg-red-700" : "bg-red-100 text-red-600 hover:bg-red-200"
        }`}
      >
        {isPending ? "Deleting..." : isConfirming ? "Confirm Delete" : "Delete"}
      </button>

      {(state.status === "error" || state.status === "confirm") && (
        <p className={`text-sm mb-2 ${isConfirming ? "text-orange-500" : "text-red-500"}`}>{state.message}</p>
      )}
    </form>
  );
}
