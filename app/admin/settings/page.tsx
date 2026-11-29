
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  UserRound,
  KeyRound,
  Save,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function SettingsPage() {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      const { data, error } = await supabase.auth.getUser();

      if (error) {
        setMessage("Could not load admin profile.");
        return;
      }

      setEmail(data.user?.email || "");
    }

    loadProfile();
  }, []);

  async function changePassword() {
    if (newPassword.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
    } else {
      setNewPassword("");
      setMessage("Password updated successfully.");
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7fc] p-5 sm:p-9">
      <div className="mx-auto max-w-4xl">

        <Link
          href="/admin/dashboard"
          className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-black text-slate-900">
            Settings
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage your CertiVerify administration settings.
          </p>
        </div>

        <div className="space-y-6">

          {/* ADMIN PROFILE */}
          <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <UserRound size={22} />
              </div>

              <div>
                <h2 className="font-black">Admin Profile</h2>
                <p className="text-sm text-slate-500">
                  Your administrator account
                </p>
              </div>
            </div>

            <label className="mb-2 block text-sm font-bold text-slate-700">
              Admin Email
            </label>

            <input
              value={email}
              readOnly
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600"
            />
          </section>

          {/* CHANGE PASSWORD */}
          <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <KeyRound size={22} />
              </div>

              <div>
                <h2 className="font-black">Change Password</h2>
                <p className="text-sm text-slate-500">
                  Update your admin account password
                </p>
              </div>
            </div>

            <input
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
            />

            <button
              onClick={changePassword}
              disabled={loading}
              className="mt-4 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={17} />
              {loading ? "Updating..." : "Update Password"}
            </button>
          </section>

          {/* SECURITY */}
          <section className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5">
            <ShieldCheck className="shrink-0 text-blue-600" size={25} />

            <div>
              <h3 className="font-bold text-blue-900">
                Account Security
              </h3>
              <p className="mt-1 text-sm text-blue-700">
                Your administrator access is protected by Supabase
                authentication.
              </p>
            </div>
          </section>

          {message && (
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm font-medium text-blue-700">
              {message}
            </div>
          )}

        </div>

        <p className="mt-8 text-center text-xs text-slate-400">
          © 2026 CertiVerify · Admin Settings
        </p>

      </div>
    </main>
  );
}
