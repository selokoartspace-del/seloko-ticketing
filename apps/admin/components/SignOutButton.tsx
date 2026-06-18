"use client";

import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@seloko/shared";

export function SignOutButton() {
  const router = useRouter();
  async function signOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }
  return (
    <button onClick={signOut} className="btn btn-ghost w-full">
      Keluar
    </button>
  );
}
