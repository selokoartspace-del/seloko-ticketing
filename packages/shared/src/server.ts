import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";
import {
  getSupabaseAnonKey,
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
} from "./env";

// NOTE: do not re-export the integrations here — they import Node built-ins
// (node:crypto, nodemailer) that break the Edge middleware runtime. Import
// payment/messaging helpers from "@seloko/shared/integrations" instead.

export interface CookieToSet {
  name: string;
  value: string;
  options: CookieOptions;
}

export interface CookieAdapter {
  getAll(): { name: string; value: string }[];
  setAll(cookies: CookieToSet[]): void;
}

/**
 * Auth-aware server client. Pass a cookie adapter that bridges to the host
 * framework (e.g. Next.js `cookies()`).
 */
export function createSupabaseServerClient(cookies: CookieAdapter) {
  return createServerClient<Database>(
    getSupabaseUrl(),
    getSupabaseAnonKey(),
    {
      cookies: {
        getAll() {
          return cookies.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookies.setAll(cookiesToSet);
          } catch {
            // Called from a Server Component; safe to ignore when middleware
            // is responsible for refreshing the session.
          }
        },
      },
    },
  );
}

/**
 * Service-role client. Bypasses RLS. Server-side only — never expose to the
 * browser.
 */
export function createSupabaseAdminClient() {
  return createClient<Database>(
    getSupabaseUrl(),
    getSupabaseServiceRoleKey(),
    {
      auth: { autoRefreshToken: false, persistSession: false },
    },
  );
}
