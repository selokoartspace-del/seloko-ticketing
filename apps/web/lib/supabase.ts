import { cookies } from "next/headers";
import {
  createSupabaseServerClient,
  createSupabaseAdminClient,
  type CookieToSet,
} from "@seloko/shared/server";

export function getServerSupabase() {
  const cookieStore = cookies();
  return createSupabaseServerClient({
    getAll() {
      return cookieStore.getAll();
    },
    setAll(toSet: CookieToSet[]) {
      for (const { name, value, options } of toSet) {
        cookieStore.set(name, value, options);
      }
    },
  });
}

export function getAdminSupabase() {
  return createSupabaseAdminClient();
}
