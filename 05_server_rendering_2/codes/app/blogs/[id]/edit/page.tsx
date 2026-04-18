import Link from "next/link";
import { notFound } from "next/navigation";
import { BASE_URL } from "@/lib/config";
import { EditForm } from "./edit-form";

export const dynamic = "force-dynamic";

type Blog = {
  id: number;
  title: string;
  content: string;
  author: string;
  date: string;
};

export default async function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetch(`${BASE_URL}/api/blogs/${id}`);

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
        <EditForm blog={blog} />
      </div>
    </div>
  );
}
