import Link from "next/link";
import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/auth";
import { logout } from "../login/actions";
import { site } from "@/lib/config";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/members", label: "Members" },
  { href: "/admin/import", label: "Import Excel" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAuthed())) redirect("/admin/login");

  return (
    <div className="min-h-screen">
      <header className="border-b border-brass-600/30 bg-iron-950/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="display text-xl text-paper">
              {site.name} <span className="text-brass-500">·</span>{" "}
              <span className="text-brass-400">Desk</span>
            </Link>
            <nav className="flex gap-5">
              {nav.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="font-[family-name:var(--font-heading)] text-sm uppercase tracking-widest text-paper-dim hover:text-brass-300"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              target="_blank"
              className="accent text-xs uppercase tracking-widest text-paper-dim/70 hover:text-brass-300"
            >
              View Site ↗
            </Link>
            <form action={logout}>
              <button className="btn-ghost rounded-sm px-3 py-1.5 text-xs">
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
    </div>
  );
}
