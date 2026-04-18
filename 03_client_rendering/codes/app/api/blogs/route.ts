import { type NextRequest } from "next/server";
import { z } from "zod";
import { findAllBlogs, createBlog } from "@/db/blogs";

const CreateBlogSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  author: z.string().min(1),
  date: z.string().min(1),
});

export async function GET(request: NextRequest) {
  const author = request.nextUrl.searchParams.get("author") ?? undefined;
  const data = findAllBlogs(author);
  return Response.json(data);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const result = CreateBlogSchema.safeParse(body);

  if (!result.success) {
    return Response.json({ error: result.error.issues }, { status: 400 });
  }

  const blog = createBlog(result.data);
  return Response.json(blog, { status: 201 });
}
