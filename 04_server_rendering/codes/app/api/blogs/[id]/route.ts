import { z } from "zod";
import { findBlogById, updateBlog, deleteBlog } from "@/db/blogs";

const UpdateBlogSchema = z.object({
  title: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  author: z.string().min(1).optional(),
  date: z.string().min(1).optional(),
});

export async function GET(_req: Request, ctx: RouteContext<"/api/blogs/[id]">) {
  const { id } = await ctx.params;
  const blog = findBlogById(Number(id));

  if (!blog) {
    return Response.json({ error: "Blog not found" }, { status: 404 });
  }

  // 模拟一个错误，任何过来的请求都会抛错误，来看看前端的错误处理
  // throw new Error("Simulated server error");

  return Response.json(blog);
}

export async function PUT(req: Request, ctx: RouteContext<"/api/blogs/[id]">) {
  const { id } = await ctx.params;
  const body = await req.json();
  const result = UpdateBlogSchema.safeParse(body);

  if (!result.success) {
    return Response.json({ error: result.error.issues }, { status: 400 });
  }

  const blog = updateBlog(Number(id), result.data);

  if (!blog) {
    return Response.json({ error: "Blog not found" }, { status: 404 });
  }

  return Response.json(blog);
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/blogs/[id]">) {
  const { id } = await ctx.params;
  const deleted = deleteBlog(Number(id));

  if (!deleted) {
    return Response.json({ error: "Blog not found" }, { status: 404 });
  }

  return new Response(null, { status: 204 });
}
