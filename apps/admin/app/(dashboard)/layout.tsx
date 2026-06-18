import { requireAdmin } from "@/lib/auth";
import { Sidebar } from "@/components/Sidebar";
import { SignOutButton } from "@/components/SignOutButton";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireAdmin();

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-64 flex-col justify-between border-r border-slate-200 bg-white p-4">
        <div>
          <div className="mb-6 flex items-center gap-2 px-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-seloko-purple to-seloko-pink font-bold text-white">
              S
            </span>
            <span className="font-semibold">Seloko Admin</span>
          </div>
          <Sidebar />
        </div>
        <div className="space-y-3">
          <div className="px-2 text-xs text-slate-500">
            <p className="font-medium text-slate-700">
              {profile.full_name ?? profile.email}
            </p>
            <p>{profile.email}</p>
          </div>
          <SignOutButton />
        </div>
      </aside>
      <main className="flex-1 overflow-x-hidden p-8">{children}</main>
    </div>
  );
}
