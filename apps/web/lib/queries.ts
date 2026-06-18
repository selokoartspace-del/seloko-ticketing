import { getServerSupabase } from "./supabase";
import type { EventRow, EventWithTicketTypes } from "@seloko/shared";

export async function getPublishedEvents(): Promise<EventRow[]> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("status", "published")
    .order("starts_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function getFeaturedEvents(): Promise<EventRow[]> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("status", "published")
    .eq("is_featured", true)
    .order("starts_at", { ascending: true })
    .limit(3);
  if (error) throw error;
  return data ?? [];
}

export async function getEventBySlug(
  slug: string,
): Promise<EventWithTicketTypes | null> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("*, ticket_types(*)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return data as unknown as EventWithTicketTypes;
}
