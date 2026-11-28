"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    window.location.href = "/";
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-5 text-white">
      <form onSubmit={login}
        className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8">
        <h1 className="text-2xl font-bold">
          PROPERTY <span className="text-emerald-400">HUB</span>
        </h1>
        <p className="mb-7 mt-2 text-sm text-slate-400">
          Developer Management System
        </p>

        <label className="text-sm">Email</label>
        <input required type="email" value={email}
          onChange={e => setEmail(e.target.value)}
          className="mt-2 mb-4 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white" />

        <label className="text-sm">Password</label>
        <input required type="password" value={password}
          onChange={e => setPassword(e.target.value)}
          className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white" />

        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

        <button disabled={loading}
          className="mt-6 w-full rounded-lg bg-emerald-600 p-3 font-semibold disabled:opacity-50">
          {loading ? "Memproses..." : "Login"}
        </button>
      </form>
    </main>
  );
}
