import Link from "next/link";
import blogs from "@/data/blogs.json";

export default function BlogsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-10">
      <aside className="w-64 shrink-0">
        <h2 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">All Posts</h2>
        <ul className="space-y-2">
          {blogs.map((blog) => (
            <li key={blog.id}>
              <Link href={`/blogs/${blog.id}`} className="text-sm text-blue-600 hover:underline line-clamp-2">
                {blog.title}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
      <div className="flex-1">{children}</div>
    </div>
  );
}
