import { SignOutButton } from "@/components/SignOutButton";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="card max-w-sm p-8 text-center">
        <h1 className="text-xl font-bold">Akses Ditolak</h1>
        <p className="mt-2 text-sm text-slate-500">
          Akun Anda tidak memiliki peran admin. Hubungi administrator untuk
          mendapatkan akses.
        </p>
        <div className="mt-6">
          <SignOutButton />
        </div>
      </div>
    </div>
  );
}
