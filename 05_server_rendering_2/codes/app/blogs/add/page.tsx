import Link from "next/link";
import { AddForm } from "./add-form";

export default function AddBlogPage() {
  return (
    <div className="min-h-screen bg-indigo-50 py-12">
      <div className="max-w-xl mx-auto px-6">
        <div className="mb-6">
          <Link href="/blogs" className="text-indigo-500 hover:text-indigo-700 text-sm">
            ← Back to blogs
          </Link>
        </div>
        <h1 className="text-3xl font-bold text-indigo-900 mb-8">New Blog</h1>
        <AddForm />
      </div>
    </div>
  );
}
