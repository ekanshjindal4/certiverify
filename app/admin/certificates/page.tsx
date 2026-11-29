
import { checkAdmin } from "@/lib/check-admin";
import CertificatesClient from "./CertificatesClient";
import { connection } from "next/server";
import { Suspense } from "react";

export const instant = false;

async function CertificatesContent() {
  await connection();
  await checkAdmin();

  return <CertificatesClient />;
}

export default function CertificatesPage() {
  return (
    <Suspense fallback={<p>Loading certificates...</p>}>
      <CertificatesContent />
    </Suspense>
  );
}
