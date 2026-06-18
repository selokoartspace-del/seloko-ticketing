"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@seloko/shared";
import type { EventStatus } from "@seloko/shared";

function str(form: FormData, key: string): string {
  return (form.get(key) as string | null)?.trim() ?? "";
}

function optionalStr(form: FormData, key: string): string | null {
  const v = str(form, key);
  return v.length > 0 ? v : null;
}

function toIso(value: string): string {
  return new Date(value).toISOString();
}

export async function saveEvent(eventId: string | null, form: FormData) {
  await requireAdmin();
  const supabase = getServerSupabase();

  const title = str(form, "title");
  const startsAtRaw = str(form, "starts_at");
  if (!title || !startsAtRaw) {
    throw new Error("Judul dan waktu mulai wajib diisi.");
  }

  const endsAtRaw = str(form, "ends_at");
  const payload = {
    title,
    slug: optionalStr(form, "slug") ?? slugify(title),
    description: optionalStr(form, "description"),
    category: optionalStr(form, "category"),
    venue: optionalStr(form, "venue"),
    address: optionalStr(form, "address"),
    city: optionalStr(form, "city"),
    organizer: optionalStr(form, "organizer"),
    banner_url: optionalStr(form, "banner_url"),
    starts_at: toIso(startsAtRaw),
    ends_at: endsAtRaw ? toIso(endsAtRaw) : null,
    status: (str(form, "status") || "draft") as EventStatus,
    is_featured: form.get("is_featured") === "on",
  };

  if (eventId) {
    const { error } = await supabase
      .from("events")
      .update(payload)
      .eq("id", eventId);
    if (error) throw new Error(error.message);
    revalidatePath(`/events/${eventId}`);
  } else {
    const { data, error } = await supabase
      .from("events")
      .insert(payload)
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    revalidatePath("/events");
    redirect(`/events/${data.id}`);
  }
  revalidatePath("/events");
}

export async function deleteEvent(eventId: string) {
  await requireAdmin();
  const supabase = getServerSupabase();
  const { error } = await supabase.from("events").delete().eq("id", eventId);
  if (error) throw new Error(error.message);
  revalidatePath("/events");
  redirect("/events");
}

export async function saveTicketType(
  eventId: string,
  ticketTypeId: string | null,
  form: FormData,
) {
  await requireAdmin();
  const supabase = getServerSupabase();

  const payload = {
    event_id: eventId,
    name: str(form, "name"),
    description: optionalStr(form, "description"),
    price: Number(str(form, "price") || "0"),
    quota: Number(str(form, "quota") || "0"),
    max_per_order: Number(str(form, "max_per_order") || "10"),
    is_active: form.get("is_active") === "on",
  };
  if (!payload.name) throw new Error("Nama tipe tiket wajib diisi.");

  if (ticketTypeId) {
    const { error } = await supabase
      .from("ticket_types")
      .update(payload)
      .eq("id", ticketTypeId);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("ticket_types").insert(payload);
    if (error) throw new Error(error.message);
  }
  revalidatePath(`/events/${eventId}`);
}

export async function deleteTicketType(eventId: string, ticketTypeId: string) {
  await requireAdmin();
  const supabase = getServerSupabase();
  const { error } = await supabase
    .from("ticket_types")
    .delete()
    .eq("id", ticketTypeId);
  if (error) throw new Error(error.message);
  revalidatePath(`/events/${eventId}`);
}
