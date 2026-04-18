import blogs from "@/data/blogs.json";
import { notFound } from "next/navigation";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const blog = blogs.find((b) => b.id === Number(id));

  if (!blog) notFound();

  return (
    <article>
      <h1 className="text-3xl font-bold mb-2">{blog.title}</h1>
      <p className="text-sm text-gray-400 mb-6">
        {blog.author} - {blog.date}
      </p>
      <p className="text-gray-700 leading-relaxed">{blog.content}</p>
    </article>
  );
}
