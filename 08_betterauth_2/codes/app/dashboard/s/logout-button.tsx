"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function ServerLogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await authClient.signOut();
    router.replace("/login/s");
  }

  return (
    <button
      onClick={handleLogout}
      className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
    >
      Logout
    </button>
  );
}
