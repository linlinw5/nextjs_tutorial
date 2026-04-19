import { auth } from "./auth";
import { db } from "./client";
import { user } from "./schema";

const TEST_USERS = [
  { email: "admin@example.com", name: "Admin", password: "password" },
  { email: "jack@example.com", name: "Jack", password: "cisco123" },
];

export async function seedUsers() {
  const existing = await db.select().from(user);
  if (existing.length > 0) return;

  for (const u of TEST_USERS) {
    await auth.api.signUpEmail({ body: u });
    console.log(`[seed] created ${u.email}`);
  }
}
