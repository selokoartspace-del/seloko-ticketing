import { redirect } from "next/navigation";
import { getServerSupabase } from "./supabase";
import type { ProfileRow } from "@seloko/shared";

export async function getCurrentProfile(): Promise<ProfileRow | null> {
  const supabase = getServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  return data ?? null;
}

/** Require an authenticated admin. Redirects otherwise. */
export async function requireAdmin(): Promise<ProfileRow> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/forbidden");
  return profile;
}
