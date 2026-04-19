import { auth } from "@/lib/auth";
import { db } from "./client";
import { user } from "./schema";

const TEST_USERS = [
  { email: "admin@example.com", name: "Admin", password: "password123" },
  { email: "jack@example.com", name: "Jack", password: "cisco123" },
];

async function seedUsers() {
  const existing = await db.select().from(user);
  if (existing.length > 0) {
    console.log("[seed] users already exist, skipping");
    return;
  }

  for (const u of TEST_USERS) {
    await auth.api.signUpEmail({ body: u });
    console.log(`[seed] created ${u.email}`);
  }
}

seedUsers().catch(console.error);
