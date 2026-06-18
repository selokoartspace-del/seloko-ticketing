import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase";
import { TopBar } from "@/components/TopBar";
import { Scanner } from "@/components/Scanner";

export const dynamic = "force-dynamic";

export default async function ScanPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { title?: string };
}) {
  await requireStaff();
  const supabase = getServerSupabase();
  const { data: event } = await supabase
    .from("events")
    .select("id, title")
    .eq("id", params.id)
    .maybeSingle();

  const title = event?.title ?? searchParams.title ?? "Event";

  return (
    <div className="min-h-screen pb-24">
      <TopBar title={title} />
      <div className="mx-auto max-w-md px-4 py-4">
        <Link href="/" className="text-sm text-white/50">
          ← Pilih event lain
        </Link>
        <div className="mt-4">
          <Scanner eventId={params.id} eventTitle={title} />
        </div>
      </div>
    </div>
  );
}
