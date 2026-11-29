
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Shield,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    if (data.user) {
      router.push("/admin/dashboard");
      router.refresh();
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f7ff] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[30px] bg-white shadow-2xl shadow-blue-100 lg:grid-cols-2">

        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-700 to-indigo-950 p-12 text-white lg:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />

          <Link href="/" className="relative flex items-center gap-3">
            <div className="rounded-xl bg-white/15 p-3">
              <ShieldCheck size={28} />
            </div>
            <span className="text-xl font-black">CertiVerify</span>
          </Link>

          <div className="relative">
            <div className="mb-7 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/20 bg-white/10">
              <ShieldCheck size={43} />
            </div>

            <h1 className="text-4xl font-black leading-tight">
              Manage certificates.
              <br />
              Build digital trust.
            </h1>

            <p className="mt-6 max-w-sm leading-8 text-blue-100">
              Welcome to the CertiVerify administration portal.
              Manage authorized certificate records from one secure platform.
            </p>

            <div className="mt-9 flex items-center gap-3 text-sm text-blue-100">
              <Shield size={19} />
              Secure administration portal
            </div>
          </div>

          <p className="relative text-xs text-blue-200">
            © 2026 CertiVerify. Digital Trust Platform.
          </p>
        </div>

        <div className="flex flex-col justify-center p-7 sm:p-12">
          <Link
            href="/"
            className="mb-12 flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} /> Back to Homepage
          </Link>

          <div className="mb-9">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <LockKeyhole size={28} />
            </div>

            <p className="text-xs font-bold uppercase tracking-[3px] text-blue-600">
              Administrator Access
            </p>

            <h2 className="mt-3 text-3xl font-black text-slate-900">
              Welcome back
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Sign in using your authorized administrator account.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Admin Email
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-500">
                <Mail size={19} className="text-slate-400" />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full py-4 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-500">
                <LockKeyhole size={19} className="text-slate-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full py-4 text-sm outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-blue-600 py-4 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In to Dashboard"}
              {!loading && <ArrowRight size={18} className="ml-2" />}
            </button>
          </form>

          <div className="mt-8 rounded-xl bg-blue-50 p-4">
            <p className="text-xs leading-6 text-blue-700">
              <ShieldCheck size={16} className="mr-2 inline" />
              Sign-in is handled through Supabase Authentication.
            </p>
          </div>

          <p className="mt-8 text-center text-xs text-slate-400">
            CertiVerify · Digital Certificate Management
          </p>
        </div>
      </div>
    </main>
  );
}
