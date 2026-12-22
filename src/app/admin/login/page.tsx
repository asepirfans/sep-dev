"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TextField } from "@/components/admin/ui";
import { loginAdminAction } from "@/lib/actions/auth";

/** Back to the page that asked for the login, but never off the admin area. */
function destination(): string {
  const target = new URLSearchParams(window.location.search).get("redirectTo") ?? "";
  return /^\/admin(\/[\w-]+)*$/.test(target) ? target : "/admin";
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(undefined);
    try {
      const res = await loginAdminAction(new FormData(event.currentTarget));
      if (res.success) {
        router.push(destination());
        router.refresh();
        return;
      }
      setError(res.error);
    } catch {
      setError("Could not reach the server. Try again.");
    }
    setLoading(false);
  };

  return (
    <main className="admin grid min-h-svh place-items-center bg-ink px-5 py-10">
      <div className="w-full max-w-md rounded-3xl bg-page p-7 sm:p-10">
        <h1>Log in</h1>
        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="username"
            defaultValue="asepirfans.9c@gmail.com"
            required
          />
          <TextField label="Password" name="password" type="password" autoComplete="current-password" autoFocus required />
          {error && (
            <p role="alert" className="font-semibold text-alert">
              {error}
            </p>
          )}
          <button type="submit" disabled={loading} className="abtn abtn-solid w-full">
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>
        <Link href="/" className="link mt-6 inline-block py-2">
          Back to the site
        </Link>
      </div>
    </main>
  );
}
