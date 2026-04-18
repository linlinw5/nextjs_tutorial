import Link from "next/link";

export default function HomePage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">Welcome to My Blog</h1>
      <p className="text-gray-600 leading-relaxed flex items-center gap-2">
        A Next.js learning blog. Browse
        <Link href="/blogs" className="text-indigo-600 hover:underline">
          all posts
        </Link>
        or read
        <Link href="/about" className="text-indigo-600 hover:underline">
          about this site
        </Link>
        .
      </p>
    </div>
  );
}
