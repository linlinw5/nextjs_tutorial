"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth, fetchWithCookies } from "../../lib/auth-fetch";

type User = { id: number; username: string };

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "unauth">("loading");

  useEffect(() => {
    fetchMe();
  }, []);

  async function fetchMe() {
    try {
      const res = await fetchWithAuth("/auth/me");
      if (res.ok) {
        setUser(await res.json());
        setStatus("ok");
      } else {
        setStatus("unauth");
        router.replace("/");
      }
    } catch {
      setStatus("unauth");
      router.replace("/");
    }
  }

  async function handleLogout() {
    await fetchWithCookies("/auth/logout", { method: "POST" });
    router.replace("/");
  }

  if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Loading…</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="mb-4 text-2xl font-semibold">Dashboard</h1>

        {user && (
          <p className="mb-6 text-sm text-gray-600">
            Welcome, <span className="font-medium text-gray-900">{user.username}</span>{" "}
            <span className="text-gray-400">(id: {user.id})</span>
          </p>
        )}

        <button
          onClick={handleLogout}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
        >
          Logout
        </button>
      </div>
    </main>
  );
}
