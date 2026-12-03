
"use client";

import { useState } from "react";
import {
  ShieldCheck,
  Search,
  ArrowRight,
  ArrowUpRight,
  QrCode,
  FileCheck,
  LockKeyhole,
  GraduationCap,
  CheckCircle2,
  Menu,
  X,
  Fingerprint,
  BadgeCheck,
  Globe,
  Zap,
  Building2,
  Shield,
  Plus,
} from "lucide-react";

export default function Home() {
  const [certificateId, setCertificateId] = useState("");
  const [message, setMessage] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  function handleVerify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!certificateId.trim()) {
      setMessage("Please enter a Certificate ID.");
      return;
    }

    window.location.href = `/verify?id=${encodeURIComponent(
      certificateId.trim()
    )}`;
  }

  async function handlePdfUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    setMessage("");

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("Please select a PDF file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage("PDF size must be less than 10 MB.");
      return;
    }

    try {
      setPdfLoading(true);
      setMessage("Reading your certificate PDF...");

      const pdfjsLib = await import(
        "pdfjs-dist/legacy/build/pdf.mjs"
      );

      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
        import.meta.url
      ).toString();

      const buffer = await file.arrayBuffer();

      const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
      }).promise;

      let extractedText = "";

      for (
        let pageNumber = 1;
        pageNumber <= pdf.numPages;
        pageNumber++
      ) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();

        extractedText +=
          content.items
            .map((item) => ("str" in item ? item.str : ""))
            .join(" ") + " ";
      }

      const normalizedText = extractedText.replace(/\s+/g, " ");

      const idMatch = normalizedText.match(
        /(?:Certificate\s*ID|Certificate\s*No\.?|Certificate\s*Number)\s*[:#-]?\s*([A-Z0-9]+(?:-[A-Z0-9]+)*)/i
      );

      if (idMatch?.[1]) {
        const extractedId = idMatch[1].trim();

        setCertificateId(extractedId);
        setMessage("Certificate ID found! Redirecting to verification...");

        window.location.href = `/verify?id=${encodeURIComponent(
          extractedId
        )}`;
      } else {
        setMessage(
          "Certificate ID label not found. Please enter the ID manually."
        );
      }
    } catch (error) {
      console.error("PDF reading error:", error);
      setMessage(
        "Could not read this PDF. Please try another PDF."
      );
    } finally {
      setPdfLoading(false);
      e.target.value = "";
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f9ff] text-[#15213b]">

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <a href="#" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg shadow-blue-200">
              <ShieldCheck size={25} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                Certi<span className="text-blue-600">Verify</span>
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-slate-400">
                Digital Trust Platform
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-9 text-sm font-semibold text-slate-600 md:flex">
            <a href="#" className="text-blue-600">Home</a>
            <a href="#features" className="transition hover:text-blue-600">Features</a>
            <a href="#how-it-works" className="transition hover:text-blue-600">How it works</a>
            <a href="#about" className="transition hover:text-blue-600">About</a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <a
              href="/admin/login"
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
            >
              Admin Login
            </a>

            <a
              href="#verify"
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700"
            >
              Verify Certificate <ArrowRight size={15} className="ml-2 inline" />
            </a>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-xl border border-slate-200 p-2 md:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-6 py-5 md:hidden">
            <div className="flex flex-col gap-5 text-sm font-semibold">
              <a href="#" onClick={() => setMenuOpen(false)}>Home</a>
              <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
              <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
              <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
              <a href="#verify" onClick={() => setMenuOpen(false)} className="text-blue-600">
                Verify Certificate
              </a>
              <a
                href="/admin/login"
                onClick={() => setMenuOpen(false)}
                className="text-blue-600"
              >
                Admin Login
              </a>
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="relative px-6 pb-24 pt-20 lg:pb-32 lg:pt-28">

        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-blue-200/40 blur-[110px]" />
        <div className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-indigo-200/40 blur-[110px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">

          <div>
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-bold text-blue-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              SMART DIGITAL CERTIFICATE PLATFORM
            </div>

            <h2 className="max-w-2xl text-5xl font-black leading-[1.12] tracking-tight text-[#14213d] md:text-6xl lg:text-[68px]">
              Trust what you
              <span className="block text-blue-600">can verify.</span>
            </h2>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-500 md:text-lg">
              A smarter way to issue, manage and verify digital certificates.
              Bringing institutions and certificate holders together through
              secure digital verification.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#verify"
                className="rounded-xl bg-blue-600 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700"
              >
                Verify a Certificate <ArrowRight className="ml-2 inline" size={17} />
              </a>

              <a
                href="#how-it-works"
                className="rounded-xl border border-slate-200 bg-white px-7 py-4 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
              >
                Explore Platform <ArrowUpRight className="ml-2 inline" size={17} />
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6 text-sm font-medium text-slate-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-500" />
                Secure verification
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-500" />
                QR enabled
              </span>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative mx-auto w-full max-w-lg">

            <div className="absolute -inset-5 rounded-[40px] bg-gradient-to-br from-blue-200/60 to-indigo-200/50 blur-2xl" />

            <div className="relative rounded-[30px] border border-white bg-white p-5 shadow-2xl shadow-blue-100/80 sm:p-8">

              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    Digital Credentials
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold">Certificate Preview</h3>
                </div>

                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <FileCheck size={25} />
                </div>
              </div>

              <div className="my-7 rounded-2xl border-2 border-dashed border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-6 text-center sm:p-8">

                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white text-blue-600 shadow-md">
                  <GraduationCap size={32} />
                </div>

                <p className="text-[10px] font-bold uppercase tracking-[3px] text-blue-600">
                  Certificate of Achievement
                </p>

                <h4 className="mt-4 text-2xl font-black text-[#17284b]">
                  Digital Excellence
                </h4>

                <p className="mt-3 text-sm text-slate-500">
                  This is a sample certificate preview
                </p>

                <div className="mx-auto my-6 h-px w-32 bg-blue-200" />

                <div className="flex items-center justify-between text-left">
                  <div>
                    <p className="text-[10px] text-slate-400">CERTIFICATE ID</p>
                    <p className="mt-1 text-xs font-bold text-slate-700">
                      CV-DEMO-2026
                    </p>
                  </div>

                  <div className="rounded-xl bg-white p-3 shadow-sm">
                    <QrCode size={42} className="text-[#17284b]" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-green-100 p-2 text-green-600">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Verification ready</p>
                    <p className="text-xs text-slate-400">Illustrative preview</p>
                  </div>
                </div>
                <BadgeCheck className="text-blue-600" size={25} />
              </div>

            </div>

            <div className="absolute -right-5 top-16 hidden rounded-2xl border border-white bg-white p-4 shadow-xl sm:block">
              <Fingerprint size={28} className="text-blue-600" />
              <p className="mt-2 text-xs font-bold">Digital Identity</p>
            </div>

            <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-white bg-white p-4 shadow-xl sm:block">
              <LockKeyhole size={25} className="text-green-600" />
              <p className="mt-2 text-xs font-bold">Secure Records</p>
            </div>

          </div>
        </div>
      </section>

      {/* VERIFICATION SECTION */}
      <section id="verify" className="relative bg-[#142342] px-6 py-20 text-white">

        <div className="absolute right-0 top-0 h-full w-1/2 bg-blue-500/5 blur-3xl" />

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-300">
            <ShieldCheck size={30} />
          </div>

          <p className="text-xs font-bold uppercase tracking-[3px] text-blue-300">
            Certificate Verification
          </p>

          <h2 className="mt-4 text-3xl font-black md:text-4xl">
            Verify a certificate instantly.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-300">
            Enter a certificate ID or upload your certificate PDF to verify its authenticity instantly.
          </p>

          {/* ID VERIFICATION */}
          <form
            onSubmit={handleVerify}
            className="mx-auto mt-9 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-3 shadow-2xl sm:flex-row"
          >
            
<div className="flex flex-1 items-center gap-3 px-3">
  <Search className="shrink-0 text-slate-400" size={21} />

  <input
    value={certificateId}
    onChange={(e) => {
      setCertificateId(e.target.value);
      setMessage("");
    }}
    placeholder="Enter Certificate ID..."
    className="w-full py-3 text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400"
  />

  <label
  htmlFor="pdf-upload"
  title="Upload certificate PDF"
  aria-label="Upload certificate PDF"
  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition ${
    pdfLoading
      ? "cursor-not-allowed opacity-50"
      : "cursor-pointer hover:bg-blue-100 hover:text-blue-600"
  }`}
>
  {pdfLoading ? (
    <Search size={23} className="animate-pulse" />
  ) : (
    <Plus size={27} />
  )}
</label>

<input
  id="pdf-upload"
  type="file"
  accept=".pdf,application/pdf"
  onChange={handlePdfUpload}
  disabled={pdfLoading}
  className="hidden"
/>

  <input
    id="pdf-upload"
    type="file"
    accept=".pdf,application/pdf"
    onChange={handlePdfUpload}
    disabled={pdfLoading}
    className="hidden"
  />
</div>


            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-7 py-4 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Verify Now <ArrowRight className="ml-2 inline" size={16} />
            </button>
          </form>

         
          {message && (
            <p role="status" className="mt-4 text-sm text-blue-200">
              {message}
            </p>
          )}

          <p className="mt-5 text-xs text-slate-400">
            <LockKeyhole size={13} className="mr-2 inline" />
            Your verification will use authorized database records.
          </p>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="px-6 py-24">

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[3px] text-blue-600">
              Platform Features
            </span>

            <h2 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">
              Everything in one
              <span className="text-blue-600"> trusted platform.</span>
            </h2>

            <p className="mt-5 text-base leading-7 text-slate-500">
              Powerful tools to simplify certificate management and make
              authenticity verification easier.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {[
              {
                icon: FileCheck,
                title: "Digital Certificates",
                description: "Create and manage digital certificates with unique identification numbers.",
                color: "bg-blue-50 text-blue-600",
              },
              {
                icon: QrCode,
                title: "QR Code Verification",
                description: "Generate QR codes that link directly to certificate verification pages.",
                color: "bg-indigo-50 text-indigo-600",
              },
              {
                icon: ShieldCheck,
                title: "Secure Verification",
                description: "Check certificate authenticity against institution-authorized records.",
                color: "bg-green-50 text-green-600",
              },
              {
                icon: Building2,
                title: "Institution Management",
                description: "Give authorized institutions tools to manage their certificate records.",
                color: "bg-purple-50 text-purple-600",
              },
              {
                icon: Fingerprint,
                title: "Unique Certificate IDs",
                description: "Assign unique identifiers to individual certificate records.",
                color: "bg-orange-50 text-orange-600",
              },
              {
                icon: Zap,
                title: "Quick Access",
                description: "Make certificate verification convenient through a simple interface.",
                color: "bg-cyan-50 text-cyan-600",
              },
            ].map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div
                  key={index}
                  className="group rounded-3xl border border-slate-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/50"
                >
                  <div className={`mb-7 flex h-14 w-14 items-center justify-center rounded-2xl ${feature.color}`}>
                    <Icon size={27} />
                  </div>

                  <h3 className="text-xl font-extrabold">{feature.title}</h3>

                  <p className="mt-4 text-sm leading-7 text-slate-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="border-y border-slate-100 bg-white px-6 py-24">

        <div className="mx-auto max-w-7xl">

          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[3px] text-blue-600">
              Simple Process
            </span>

            <h2 className="mt-4 text-4xl font-black tracking-tight">
              How CertiVerify works
            </h2>
          </div>

          <div className="mt-16 grid gap-12 md:grid-cols-3">

            {[
              {
                number: "01",
                icon: Building2,
                title: "Issue Certificate",
                description: "An authorized institution creates and registers a digital certificate.",
              },
              {
                number: "02",
                icon: QrCode,
                title: "Generate QR Code",
                description: "The system creates a unique verification link and QR code.",
              },
              {
                number: "03",
                icon: BadgeCheck,
                title: "Verify Authenticity",
                description: "Anyone can check the certificate using its ID or QR code.",
              },
            ].map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={index} className="relative text-center">

                  <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-blue-600">
                    <Icon size={34} />
                  </div>

                  <span className="text-xs font-black tracking-widest text-blue-500">
                    STEP {step.number}
                  </span>

                  <h3 className="mt-3 text-xl font-extrabold">{step.title}</h3>

                  <p className="mx-auto mt-4 max-w-xs text-sm leading-7 text-slate-500">
                    {step.description}
                  </p>

                  {index !== 2 && (
                    <ArrowRight className="absolute -right-7 top-8 hidden text-blue-200 lg:block" size={28} />
                  )}

                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="px-6 py-24">

        <div className="mx-auto grid max-w-7xl items-center gap-14 rounded-[35px] bg-gradient-to-br from-blue-700 to-indigo-900 p-8 text-white md:p-14 lg:grid-cols-2">

          <div>
            <span className="text-xs font-bold uppercase tracking-[3px] text-blue-200">
              Built for Digital Trust
            </span>

            <h2 className="mt-5 text-4xl font-black leading-tight md:text-5xl">
              Making certificate verification simpler and smarter.
            </h2>

            <p className="mt-6 text-sm leading-8 text-blue-100">
              CertiVerify is designed to help educational institutions and
              organizations manage digital credentials while making
              verification accessible to students, employers and other
              authorized users.
            </p>

            <a
              href="#verify"
              className="mt-8 inline-flex items-center rounded-xl bg-white px-6 py-4 text-sm font-bold text-blue-700 transition hover:-translate-y-1"
            >
              Get Started <ArrowUpRight className="ml-2" size={17} />
            </a>
          </div>

          <div className="grid grid-cols-2 gap-4">

            {[
              { icon: Shield, title: "Security", text: "Protected records" },
              { icon: Globe, title: "Accessibility", text: "Easy verification" },
              { icon: Fingerprint, title: "Uniqueness", text: "Unique IDs" },
              { icon: Zap, title: "Efficiency", text: "Simple workflow" },
            ].map((item, index) => {
              const Icon = item.icon;

              return (
                <div key={index} className="rounded-3xl border border-white/10 bg-white/10 p-6 backdrop-blur-sm">
                  <Icon size={28} className="text-blue-200" />
                  <h3 className="mt-6 font-extrabold">{item.title}</h3>
                  <p className="mt-2 text-xs text-blue-100">{item.text}</p>
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white px-6 py-10">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-7 md:flex-row">

          <a href="#" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <ShieldCheck size={23} />
            </div>

            <div>
              <h3 className="font-extrabold">
                Certi<span className="text-blue-600">Verify</span>
              </h3>
              <p className="text-[10px] text-slate-400">Digital Trust Platform</p>
            </div>
          </a>

          <p className="text-center text-xs text-slate-400">
            © 2026 CertiVerify. All rights reserved.
          </p>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <ShieldCheck size={16} className="text-blue-600" />
            Built for digital trust
          </div>

        </div>
      </footer>

    </main>
  );
}
