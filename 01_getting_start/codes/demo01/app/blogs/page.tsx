import Link from "next/link";
import blogs from "@/data/blogs.json";

export default function BlogsPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">All Posts</h1>
      <ul className="space-y-6">
        {blogs.map((blog) => (
          <li key={blog.id} className="border-b pb-6">
            <Link
              href={`/blogs/${blog.id}`}
              className="text-xl font-semibold text-blue-600 hover:underline"
            >
              {blog.title}
            </Link>
            <p className="text-sm text-gray-400 mt-1">
              {blog.author} - {blog.date}
            </p>
            <p className="text-gray-600 mt-2 line-clamp-2">{blog.content}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
