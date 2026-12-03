
"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
  ShieldCheck,
  Search,
  CheckCircle,
  XCircle,
  Award,
  Upload,
} from "lucide-react";

type Certificate = {
  certificate_id: string;
  recipient_name: string;
  course_name: string;
  issue_date: string;
  status: string;
};

export default function VerifyPage() {
  const [certificateId, setCertificateId] = useState("");
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfMessage, setPdfMessage] = useState("");

  async function verifyCertificate(id?: string) {
    const idToVerify = (id ?? certificateId).trim();

    if (!idToVerify) return;

    setCertificateId(idToVerify);
    setLoading(true);
    setCertificate(null);
    setError("");
    setSearched(false);

    const { data, error } = await supabase.rpc("verify_certificate", {
      cert_id: idToVerify,
    });

    setLoading(false);
    setSearched(true);

    if (error) {
      setError("Verification failed. Please try again.");
      console.error(error);
      return;
    }

    if (data && data.length > 0) {
      setCertificate(data[0] as Certificate);
    }
  }

  async function handlePdfUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    setPdfMessage("");
    setCertificate(null);
    setSearched(false);
    setError("");

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setPdfMessage("Please select a PDF file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setPdfMessage("PDF size must be less than 10 MB.");
      return;
    }

    try {
      setPdfLoading(true);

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
  setPdfMessage("Certificate ID found! Verifying...");

  await verifyCertificate(extractedId);
} else {
  setPdfMessage(
    "Certificate ID label not found. Please enter the ID manually."
  );
}

      
    } catch (err) {
      console.error(err);
      setPdfMessage(
        "Could not read this PDF. Please try another PDF."
      );
    } finally {
      setPdfLoading(false);
      e.target.value = "";
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (id) {
      setCertificateId(id);
      void verifyCertificate(id);
    }
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
            <ShieldCheck size={34} />
          </div>

          <h1 className="mt-6 text-3xl font-black text-slate-900 sm:text-4xl">
            Certificate Verification
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-500">
            Verify the authenticity of your digital certificate
            using its unique Certificate ID.
          </p>
        </div>

        <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void verifyCertificate();
            }}
          >
            <label className="mb-3 block text-sm font-bold text-slate-700">
              Enter Certificate ID
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={certificateId}
                onChange={(e) => {
                  setCertificateId(e.target.value);
                  setPdfMessage("");
                }}
                placeholder="Example: CV-2026-ABC123"
                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />

              <button
                type="submit"
                disabled={loading || pdfLoading}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                <Search size={18} />
                {loading ? "Checking..." : "Verify"}
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-6">
            <div className="text-center">
              <p className="text-sm font-bold text-slate-700">
                Or upload your certificate PDF
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Upload a text-based PDF to automatically find its Certificate ID.
              </p>
            </div>

            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/50 px-5 py-7 text-center transition hover:border-blue-400 hover:bg-blue-50">
              {pdfLoading ? (
                <Search
                  className="animate-pulse text-blue-600"
                  size={30}
                />
              ) : (
                <Upload className="text-blue-600" size={30} />
              )}

              <span className="mt-3 text-sm font-bold text-slate-800">
                {pdfLoading
                  ? "Reading PDF..."
                  : "Choose PDF Certificate"}
              </span>

              <span className="mt-1 text-xs text-slate-500">
                PDF only · Maximum 10 MB
              </span>

              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handlePdfUpload}
                disabled={pdfLoading}
                className="hidden"
              />
            </label>

            {pdfMessage && (
              <p className="mt-3 text-center text-sm font-medium text-blue-700">
                {pdfMessage}
              </p>
            )}
          </div>
        </div>

        {loading && (
          <p className="mt-6 text-center text-sm font-medium text-blue-600">
            Checking certificate...
          </p>
        )}

        {searched && (
          <div className="mt-7">
            {certificate ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-3">
                  {certificate.status === "valid" ? (
                    <CheckCircle className="text-emerald-600" size={32} />
                  ) : (
                    <XCircle className="text-red-600" size={32} />
                  )}

                  <div>
                    <h2 className="text-xl font-black text-slate-900">
                      {certificate.status === "valid"
                        ? "Certificate Verified"
                        : "Certificate Revoked"}
                    </h2>

                    <p className="text-sm text-slate-500">
                      {certificate.status === "valid"
                        ? "This certificate is currently valid."
                        : "This certificate is no longer valid."}
                    </p>
                  </div>
                </div>

                <div className="mt-7 rounded-2xl bg-slate-50 p-5">
                  <div className="mb-5 flex items-center gap-3">
                    <Award className="text-blue-600" size={25} />
                    <h3 className="font-bold text-slate-800">
                      Certificate Details
                    </h3>
                  </div>

                  <div className="space-y-4 text-sm">
                    <div>
                      <p className="text-slate-500">Certificate ID</p>
                      <p className="mt-1 font-bold text-slate-900">
                        {certificate.certificate_id}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500">Recipient Name</p>
                      <p className="mt-1 font-bold text-slate-900">
                        {certificate.recipient_name}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500">Course Name</p>
                      <p className="mt-1 font-bold text-slate-900">
                        {certificate.course_name}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500">Issue Date</p>
                      <p className="mt-1 font-bold text-slate-900">
                        {certificate.issue_date}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                <XCircle className="mx-auto text-red-600" size={35} />

                <h3 className="mt-3 font-bold text-red-800">
                  {error
                    ? "Verification Error"
                    : "Certificate Not Found"}
                </h3>

                <p className="mt-2 text-sm text-red-700">
                  {error ||
                    "No certificate was found with this ID. Please check the ID."}
                </p>
              </div>
            )}
          </div>
        )}

        <p className="mt-10 text-center text-xs text-slate-400">
          © 2026 CertiVerify · Secure Certificate Verification
        </p>
      </div>
    </main>
  );
}
