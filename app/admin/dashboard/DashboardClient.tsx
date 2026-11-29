
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Award,
  Users,
  CheckCircle,
  XCircle,
  Search,
  Plus,
  Download,
  Settings,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  ArrowUpRight,
  FileCheck,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const router = useRouter();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [certificateStats, setCertificateStats] = useState({
  total: 0,
  valid: 0,
  revoked: 0,
  recipients: 0,
});
const [recentCertificates, setRecentCertificates] = useState<
  {
    id: string;
    certificate_id: string;
    recipient_name: string;
    course_name: string;
    issue_date: string;
    status: "valid" | "revoked";
  }[]
>([]);

useEffect(() => {
  async function loadStats() {
const { data, error } = await supabase
  .from("certificates")
  .select("*")
  .order("created_at", { ascending: false });

    if (error) {
      console.error("Dashboard stats error:", error.message);
      return;
    }

    const certificates = data || [];
    setRecentCertificates(certificates);

    setCertificateStats({
      total: certificates.length,
      valid: certificates.filter((c) => c.status === "valid").length,
      revoked: certificates.filter((c) => c.status === "revoked").length,
      recipients: new Set(
        certificates.map((c) => c.recipient_name.trim().toLowerCase())
      ).size,
    });
  }

  loadStats();
}, []);
  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  const stats = [
    {
      title: "Total Certificates",
      value: String(certificateStats.total),
      icon: Award,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Verified Certificates",
      value: String(certificateStats.valid),
      icon: CheckCircle,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Revoked Certificates",
      value: String(certificateStats.revoked),
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Total Recipients",
      value: String(certificateStats.recipients),
      icon: Users,
      color: "bg-violet-50 text-violet-600",
    },
  ];

  const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Certificates", icon: Award },
  { name: "Settings", icon: Settings },
];

  return (
    <main className="min-h-screen bg-[#f5f7fc] text-slate-800">

      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#101c3a] p-6 text-white transition-transform lg:static lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}>

          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-500 p-3">
                <ShieldCheck size={25} />
              </div>
              <span className="text-xl font-black">CertiVerify</span>
            </Link>

            <button
              onClick={() => setMobileMenu(false)}
              className="lg:hidden"
              aria-label="Close menu"
            >
              <X />
            </button>
          </div>

          <p className="mb-4 mt-12 text-xs font-bold uppercase tracking-[2px] text-slate-500">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigation.map((item, index) => (
              <button
                key={item.name}
                onClick={() => {
  if (item.name === "Certificates") {
    router.push("/admin/certificates");
  }

  if (item.name === "Settings") {
    router.push("/admin/settings");
  }
}}
                className={`flex w-full items-center gap-4 rounded-xl px-4 py-4 text-sm font-semibold transition ${
                  index === 0
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                    : "text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                <item.icon size={19} />
                {item.name}
              </button>
            ))}
          </nav>

          <div className="absolute bottom-6 left-6 right-6">
            <div className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-blue-500/20 p-2 text-blue-300">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold">Administrator</p>
                  <p className="text-xs text-slate-400">Control Panel</p>
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-400 hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <section className="min-w-0 flex-1">

          <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-5 sm:px-9">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenu(true)}
                className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
                aria-label="Open menu"
              >
                <Menu />
              </button>

              <div>
                <h1 className="text-xl font-black sm:text-2xl">
                  Dashboard
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Certificate management overview
                </p>
              </div>
            </div>

            <div className="hidden items-center gap-3 rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 sm:flex">
              <ShieldCheck size={18} />
              Admin Panel
            </div>
          </header>

          <div className="p-5 sm:p-9">

            {/* WELCOME */}
            <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-800 p-7 text-white sm:p-10">
              <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

              <div className="relative">
                <p className="text-sm font-medium text-blue-200">
                  ADMINISTRATION PORTAL
                </p>

                <h2 className="mt-3 text-2xl font-black sm:text-3xl">
                  Welcome to CertiVerify
                </h2>

                <p className="mt-3 max-w-lg text-sm leading-7 text-blue-100">
                  Manage, issue and monitor digital certificates from
                  your centralized administration dashboard.
                </p>

                <button
                  onClick={() => router.push("/admin/certificates")}
                  className="mt-6 flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
                >
                  <Plus size={18} />
                  Issue New Certificate
                </button>
              </div>
            </div>

            {/* STATISTICS */}
            <div className="mb-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <stat.icon size={23} />
                    </div>
                    <ArrowUpRight className="text-slate-300" size={20} />
                  </div>

                  <p className="mt-6 text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-2 text-3xl font-black">
                    {stat.value}
                  </h3>
                </div>
              ))}
            </div>

            {/* QUICK ACTIONS */}
            <div className="grid gap-6 xl:grid-cols-3">

              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-black">
                      Certificate Management
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Manage your digital certificate records
                    </p>
                  </div>

                  <Award className="text-blue-500" size={25} />
                </div>

                <div className="mt-7 space-y-3">
  {recentCertificates.length === 0 ? (
    <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center">
      <FileCheck className="mx-auto text-slate-300" size={42} />

      <h4 className="mt-4 font-bold">No certificates yet</h4>

      <p className="mt-2 text-sm text-slate-500">
        Your issued certificates will appear here.
      </p>

      <button
        onClick={() => router.push("/admin/certificates")}
        className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
      >
        Create First Certificate
      </button>
    </div>
  ) : (
    recentCertificates.slice(0, 5).map((certificate) => (
      <div
        key={certificate.id}
        className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="font-bold text-slate-800">
            {certificate.recipient_name}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {certificate.course_name}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {certificate.certificate_id} · {certificate.issue_date}
          </p>
        </div>

        <span
          className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${
            certificate.status === "valid"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {certificate.status === "valid" ? "Verified" : "Revoked"}
        </span>
      </div>
    ))
  )}

  <button
    onClick={() => router.push("/admin/certificates")}
    className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
  >
    Manage All Certificates
  </button>
  </div>
</div>

              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-black">Quick Actions</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Common administrative tasks
                </p>

                <div className="mt-6 space-y-3">
                  <button
                    onClick={() => router.push("/admin/certificates")}
                    className="flex w-full items-center gap-3 rounded-xl bg-blue-50 p-4 text-left text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                  >
                    <Plus size={19} />
                    Issue Certificate
                  </button>

                  <button
                    onClick={() => router.push("/admin/certificates")}
                    className="flex w-full items-center gap-3 rounded-xl bg-emerald-50 p-4 text-left text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
                  >
                    <Search size={19} />
                    Manage Certificates
                  </button>

                  <button
                    onClick={() => router.push("/")}
                    className="flex w-full items-center gap-3 rounded-xl bg-violet-50 p-4 text-left text-sm font-bold text-violet-700 transition hover:bg-violet-100"
                  >
                    <Download size={19} />
                    Public Website
                  </button>
                </div>
              </div>

            </div>

            <footer className="mt-10 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
              © 2026 CertiVerify · Digital Certificate Management
            </footer>

          </div>
        </section>
      </div>
    </main>
  );
}
