import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "My Blog",
  description: "A simple Next.js blog",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.className}>
      <body>
        <nav className="bg-indigo-800 text-white flex gap-6 px-8 py-4">
          <Link href="/" className="hover:text-gray-300">
            Home
          </Link>
          <Link href="/about" className="hover:text-gray-300">
            About
          </Link>
          <Link href="/blogs" className="hover:text-gray-300">
            Blogs
          </Link>
        </nav>
        <main className="max-w-5xl mx-auto px-8 py-8">{children}</main>
      </body>
    </html>
  );
}
