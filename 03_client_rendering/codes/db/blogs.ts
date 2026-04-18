import { eq } from "drizzle-orm";
import { db } from "./client";
import { blogs, type Blog, type NewBlog } from "./schema";

export type UpdateBlog = Partial<NewBlog>;

export function findAllBlogs(author?: string): Blog[] {
  if (author) {
    return db.select().from(blogs).where(eq(blogs.author, author)).all();
  }
  return db.select().from(blogs).all();
}

export function findBlogById(id: number): Blog | undefined {
  return db.select().from(blogs).where(eq(blogs.id, id)).get();
}

export function createBlog(data: NewBlog): Blog {
  return db.insert(blogs).values(data).returning().get();
}

export function updateBlog(id: number, data: UpdateBlog): Blog | undefined {
  return db.update(blogs).set(data).where(eq(blogs.id, id)).returning().get();
}

export function deleteBlog(id: number): boolean {
  const deleted = db.delete(blogs).where(eq(blogs.id, id)).returning().all();
  return deleted.length > 0;
}
