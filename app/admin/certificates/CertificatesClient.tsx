
"use client";


import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import QRCode from "qrcode";
import jsPDF from "jspdf";
import {
  Award,
  Plus,
  Search,
  ShieldCheck,
  X,
  RefreshCw,
  Download,
  Trash2,
} from "lucide-react";

type Certificate = {
  id: string;
  certificate_id: string;
  recipient_name: string;
  course_name: string;
  issue_date: string;
  status: "valid" | "revoked";
};

function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Generate QR Code
async function generateCertificateQR(certificateId: string) {
  const verificationUrl =
    `${window.location.origin}/verify?id=${encodeURIComponent(certificateId)}`;

  return await QRCode.toDataURL(verificationUrl, {
    width: 300,
    margin: 2,
    errorCorrectionLevel: "H",
  });
}

// Download Premium Certificate PDF
async function downloadCertificatePDF(certificate: Certificate) {
  try {
    const qr = await generateCertificateQR(certificate.certificate_id);
    const pdf = new jsPDF("landscape", "mm", "a4");

    const W = 297;
    const H = 210;

    const navy: [number, number, number] = [13, 31, 61];
    const gold: [number, number, number] = [190, 151, 75];
    const muted: [number, number, number] = [105, 115, 130];

    // Background
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, W, H, "F");

    // Outer border
    pdf.setDrawColor(...navy);
    pdf.setLineWidth(2);
    pdf.rect(7, 7, 283, 196);

    // Inner border
    pdf.setDrawColor(...gold);
    pdf.setLineWidth(0.7);
    pdf.rect(11, 11, 275, 188);

    // Header strip
    pdf.setFillColor(...navy);
    pdf.rect(12, 12, 273, 23, "F");

    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(17);
    pdf.text("CERTIVERIFY", 148.5, 26, { align: "center" });

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.text(
      "DIGITAL CERTIFICATE VERIFICATION SYSTEM",
      148.5,
      31,
      { align: "center" }
    );

    // Decorative line
    pdf.setDrawColor(...gold);
    pdf.setLineWidth(1);
    pdf.line(82, 47, 215, 47);

    // Main heading
    pdf.setTextColor(...navy);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(25);
    pdf.text("CERTIFICATE", 148.5, 62, { align: "center" });

    pdf.setTextColor(...gold);
    pdf.setFontSize(13);
    pdf.text("OF ACHIEVEMENT", 148.5, 71, {
      align: "center",
    });

    // Subtitle
    pdf.setTextColor(...muted);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.text(
      "This certificate is proudly presented to",
      148.5,
      88,
      { align: "center" }
    );

    // Recipient
    pdf.setTextColor(...navy);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(27);

    const recipientLines = pdf.splitTextToSize(
      certificate.recipient_name,
      190
    );

    pdf.text(recipientLines, 148.5, 103, {
      align: "center",
    });

    // Gold underline
    pdf.setDrawColor(...gold);
    pdf.setLineWidth(0.8);
    pdf.line(91, 114, 206, 114);

    // Course description
    pdf.setTextColor(...muted);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.text(
      "For successfully completing the course",
      148.5,
      125,
      { align: "center" }
    );

    // Course name
    pdf.setTextColor(...navy);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(19);

    const courseLines = pdf.splitTextToSize(
      certificate.course_name,
      185
    );

    pdf.text(courseLines, 148.5, 137, {
      align: "center",
    });

    // Certificate details
    pdf.setTextColor(...muted);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);

    pdf.text(
      `Issue Date: ${certificate.issue_date}`,
      148.5,
      159,
      { align: "center" }
    );

    pdf.text(
      `Certificate ID: ${certificate.certificate_id}`,
      148.5,
      167,
      { align: "center" }
    );

    // Status
    if (certificate.status === "valid") {
      pdf.setTextColor(16, 130, 85);
    } else {
      pdf.setTextColor(190, 45, 45);
    }

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.text(
      `STATUS: ${certificate.status.toUpperCase()}`,
      148.5,
      175,
      { align: "center" }
    );

    // QR panel
    pdf.setFillColor(248, 249, 252);
    pdf.roundedRect(235, 135, 40, 49, 3, 3, "F");

    pdf.addImage(qr, "PNG", 240, 138, 30, 30);

    pdf.setTextColor(...navy);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    pdf.text("SCAN TO VERIFY", 255, 177, {
      align: "center",
    });

    // Signature placeholder
    pdf.setDrawColor(...gold);
    pdf.setLineWidth(0.5);
    pdf.line(23, 178, 75, 178);

    pdf.setTextColor(...navy);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    pdf.text("AUTHORIZED SIGNATORY", 49, 184, {
      align: "center",
    });

    // Footer
    pdf.setTextColor(...muted);
    pdf.setFont("helvetica", "italic");
    pdf.setFontSize(7);
    pdf.text(
      "Verify this certificate online using the QR code.",
      148.5,
      193,
      { align: "center" }
    );

    pdf.save(`${certificate.certificate_id}.pdf`);
  } catch (error) {
    console.error("PDF generation failed:", error);
    alert("Unable to download certificate PDF.");
  }
}

export default function CertificatesClient() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [recipient, setRecipient] = useState("");
  const [course, setCourse] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  // Load Certificates
  async function loadCertificates() {
    setLoading(true);

    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setCertificates(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    setIssueDate(getLocalDate);
    loadCertificates();
  }, []);

  // Issue Certificate
  async function issueCertificate(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const certificateId =
      "CV-" +
      2026 +
      "-" +
      Math.random().toString(36).substring(2, 8).toUpperCase();

    const { error } = await supabase
      .from("certificates")
      .insert({
        certificate_id: certificateId,
        recipient_name: recipient.trim(),
        course_name: course.trim(),
        issue_date: issueDate,
        status: "valid",
      });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Certificate issued successfully!");
      setRecipient("");
      setCourse("");
      setIssueDate(new Date().toISOString().slice(0, 10));
      setShowForm(false);
      await loadCertificates();
    }

    setSaving(false);
  }

  // Revoke / Restore
  async function toggleStatus(certificate: Certificate) {
    const newStatus =
      certificate.status === "valid" ? "revoked" : "valid";

    const { error } = await supabase
      .from("certificates")
      .update({ status: newStatus })
      .eq("id", certificate.id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(`Certificate ${newStatus} successfully.`);
      await loadCertificates();
    }
  }
// Permanently Delete Certificate
async function deleteCertificate(certificate: Certificate) {
  const confirmed = window.confirm(
    `Are you sure you want to permanently delete certificate ${certificate.certificate_id}?\n\nThis action cannot be undone.`
  );

  if (!confirmed) return;

  setDeletingId(certificate.id);
  setMessage("");

  const { error } = await supabase
    .from("certificates")
    .delete()
    .eq("id", certificate.id);

  if (error) {
    setMessage(`Delete failed: ${error.message}`);
  } else {
    setMessage("Certificate deleted successfully.");
    await loadCertificates();
  }

  setDeletingId(null);
}
  // Search
  const filtered = certificates.filter((item) =>
    [
      item.certificate_id,
      item.recipient_name,
      item.course_name,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-slate-50 p-5 text-slate-800 sm:p-9">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-blue-600">
              <ShieldCheck size={18} />
              CERTIVERIFY ADMIN
            </div>

            <h1 className="text-3xl font-black">
              Certificates
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Issue and manage digital certificates.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white shadow-lg hover:bg-blue-700"
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? "Close Form" : "Issue Certificate"}
          </button>
        </header>

        {/* Message */}
        {message && (
          <div className="mb-5 rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
            {message}
          </div>
        )}

        {/* Issue Certificate Form */}
        {showForm && (
          <form
            onSubmit={issueCertificate}
            className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="mb-5 text-xl font-black">
              Issue New Certificate
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Recipient Name
                <input
                  required
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="Enter recipient name"
                  className="mt-2 w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
                />
              </label>

              <label className="text-sm font-semibold">
                Course Name
                <input
                  required
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="Enter course name"
                  className="mt-2 w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
                />
              </label>

              <label className="text-sm font-semibold">
                Issue Date
                <input
                  required
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
                />
              </label>
            </div>

            <button
              disabled={saving}
              className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white disabled:opacity-50"
            >
              {saving ? "Issuing..." : "Generate Certificate"}
            </button>
          </form>
        )}

        {/* Statistics */}
        <section className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-white p-5">
            <Award className="mb-3 text-blue-600" />
            <p className="text-sm text-slate-500">
              Total Certificates
            </p>
            <h3 className="mt-1 text-3xl font-black">
              {certificates.length}
            </h3>
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <ShieldCheck className="mb-3 text-emerald-600" />
            <p className="text-sm text-slate-500">
              Valid Certificates
            </p>
            <h3 className="mt-1 text-3xl font-black">
              {certificates.filter((c) => c.status === "valid").length}
            </h3>
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <X className="mb-3 text-red-600" />
            <p className="text-sm text-slate-500">
              Revoked Certificates
            </p>
            <h3 className="mt-1 text-3xl font-black">
              {certificates.filter((c) => c.status === "revoked").length}
            </h3>
          </div>
        </section>

        {/* Certificates Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
            <h2 className="font-black">
              All Certificates
            </h2>

            <div className="flex items-center gap-2 rounded-xl border px-3">
              <Search size={18} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search certificates..."
                className="w-48 py-3 text-sm outline-none"
              />
            </div>
          </div>

          {loading ? (
            <p className="p-8 text-center text-slate-500">
              Loading certificates...
            </p>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Award
                className="mx-auto mb-3 text-slate-300"
                size={42}
              />
              <p className="font-bold">
                No certificates found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Issue your first certificate to see it here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="p-4">Certificate ID</th>
                    <th className="p-4">Recipient</th>
                    <th className="p-4">Course</th>
                    <th className="p-4">Issue Date</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">QR Code</th>
                    <th className="p-4">PDF</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((certificate) => (
                    <tr key={certificate.id} className="border-t">
                      <td className="p-4 font-bold text-blue-700">
                        {certificate.certificate_id}
                      </td>

                      <td className="p-4">
                        {certificate.recipient_name}
                      </td>

                      <td className="p-4">
                        {certificate.course_name}
                      </td>

                      <td className="p-4">
                        {certificate.issue_date}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            certificate.status === "valid"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {certificate.status.toUpperCase()}
                        </span>
                      </td>

                      {/* QR Download */}
                      <td className="p-4">
                        <button
                          onClick={async () => {
                            try {
                              const qr = await generateCertificateQR(
                                certificate.certificate_id
                              );

                              const link = document.createElement("a");
                              link.href = qr;
                              link.download = `${certificate.certificate_id}-QR.png`;
                              link.click();
                            } catch (error) {
                              console.error(error);
                              setMessage("Unable to generate QR code.");
                            }
                          }}
                          className="flex items-center gap-1 font-bold text-emerald-600 hover:underline"
                        >
                          <Download size={15} />
                          Download QR
                        </button>
                      </td>

                      {/* PDF Download */}
                      <td className="p-4">
                        <button
                          onClick={() =>
                            downloadCertificatePDF(certificate)
                          }
                          className="flex items-center gap-1 font-bold text-blue-600 hover:underline"
                        >
                          <Download size={15} />
                          Download PDF
                        </button>
                      </td>

                      
{/* Revoke / Restore + Delete */}
<td className="p-4">
  <div className="flex items-center gap-3">
    <button
      onClick={() => toggleStatus(certificate)}
      className="font-bold text-blue-600 hover:underline"
    >
      {certificate.status === "valid" ? "Revoke" : "Restore"}
    </button>

    <button
      onClick={() => deleteCertificate(certificate)}
      disabled={deletingId === certificate.id}
      title="Permanently delete certificate"
      className="flex items-center gap-1 font-bold text-red-600 hover:text-red-800 disabled:opacity-50"
    >
      <Trash2 size={16} />
      {deletingId === certificate.id ? "Deleting..." : "Delete"}
    </button>
  </div>
</td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Refresh */}
          <div className="flex justify-end border-t p-4">
            <button
              onClick={loadCertificates}
              className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
