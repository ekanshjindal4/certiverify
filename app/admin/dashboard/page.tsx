
import { checkAdmin } from "@/lib/check-admin";
import DashboardClient from "./DashboardClient";
import { connection } from "next/server";
import { Suspense } from "react";

async function DashboardContent() {
  await connection();
  await checkAdmin();

  return <DashboardClient />;
}

export default function Dashboard() {
  return (
    <Suspense fallback={<p>Loading dashboard...</p>}>
      <DashboardContent />
    </Suspense>
  );
}
