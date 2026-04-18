import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import path from "path";

const sqlite = new Database(path.join(process.cwd(), "data/blogs.db"));

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS blogs (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    title   TEXT NOT NULL,
    content TEXT NOT NULL,
    author  TEXT NOT NULL,
    date    TEXT NOT NULL
  )
`);

const count = sqlite.prepare("SELECT COUNT(*) as count FROM blogs").get() as { count: number };
if (count.count === 0) {
  const insert = sqlite.prepare("INSERT INTO blogs (title, content, author, date) VALUES (?, ?, ?, ?)");
  const seed = [
    ["File-based Routing in Next.js", "Next.js uses the file system to define routes. Every page.tsx inside the app directory becomes a URL.", "Alice", "2024-03-01"],
    ["Layout: Shared UI Across Pages", "layout.tsx wraps around page.tsx and defines UI shared across multiple pages, such as a nav bar.", "Bob", "2024-03-05"],
    ["Dynamic Routes: One File, Infinite Pages", "Naming a folder with square brackets -- like [id] -- creates a dynamic route.", "Carol", "2024-03-10"],
    ["next/link vs <a>: Client-side Navigation", "A plain <a> tag triggers a full page reload. The Link component handles navigation on the client.", "David", "2024-03-15"],
  ];
  for (const [title, content, author, date] of seed) {
    insert.run(title, content, author, date);
  }
}

export const db = drizzle({ client: sqlite });
