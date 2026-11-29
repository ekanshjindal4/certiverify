import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

export async function checkAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: isAdmin, error } = await supabase.rpc("is_admin");

  if (error || !isAdmin) {
    await supabase.auth.signOut();
    redirect("/admin/login");
  }

  return user;
}