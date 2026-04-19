"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = { id: string; name: string; email: string };

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "unauth">("loading");

  useEffect(() => {
    fetchSession();
  }, []);

  async function fetchSession() {
    try {
      const res = await fetch("/api/auth/get-session", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.session) {
          setUser(data.user);
          setStatus("ok");
        } else {
          setStatus("unauth");
          router.replace("/");
        }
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
    try {
      await fetch("/api/auth/sign-out", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore network errors on logout
    }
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
            Welcome, <span className="font-medium text-gray-900">{user.name}</span>{" "}
            <span className="text-gray-400">({user.email})</span>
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
