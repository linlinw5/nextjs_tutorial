"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { BASE_URL } from "@/lib/config";
import type { ActionState } from "./types";

export async function createAction(prevState: ActionState, formData: FormData): Promise<ActionState> {
  let res: Response;
  try {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    res = await fetch(`${BASE_URL}/api/blogs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: formData.get("title"),
        content: formData.get("content"),
        author: formData.get("author"),
        date: formData.get("date"),
      }),
    });
  } catch {
    return { status: "error", message: "Network error, please try again." };
  }
  if (!res.ok) return { status: "error", message: `Failed to create blog. (${res.status})` };
  revalidatePath("/blogs");
  // 做法一：由server action触发重定向
  redirect("/blogs");
}

export async function updateAction(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const id = formData.get("id") as string;
  let res: Response;
  try {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    res = await fetch(`${BASE_URL}/api/blogs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: formData.get("title"),
        content: formData.get("content"),
        author: formData.get("author"),
        date: formData.get("date"),
      }),
    });
  } catch {
    return { status: "error", message: "Network error, please try again." };
  }
  if (!res.ok) return { status: "error", message: `Failed to update blog. (${res.status})` };
  revalidatePath("/blogs");
  revalidatePath(`/blogs/${id}`);
  // 做法二：server action不触发重定向，只返回状态，由前端来决定是否重定向
  return { status: "success", message: "Blog updated. Redirecting..." };
}

export async function deleteAction(prevState: ActionState, formData: FormData): Promise<ActionState> {
  // 第一次点击，返回确认状态，第二次点击才真正执行删除
  if (prevState.status !== "confirm") {
    return { status: "confirm", message: "Are you sure? Click again to confirm deletion." };
  }

  const id = formData.get("id") as string;
  let res: Response;
  try {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    res = await fetch(`${BASE_URL}/api/blogs/${id}`, { method: "DELETE" });
  } catch {
    return { status: "error", message: "Network error, please try again." };
  }
  if (!res.ok) return { status: "error", message: `Failed to delete blog. (${res.status})` };
  revalidatePath("/blogs");
  redirect("/blogs");
}
