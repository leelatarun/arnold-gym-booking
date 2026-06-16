import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/auth";
import { LoginForm } from "./LoginForm";
import { site } from "@/lib/config";

export const metadata = { title: `Staff Login — ${site.name}` };

export default async function LoginPage() {
  if (await isAuthed()) redirect("/admin");

  return (
    <main className="grid min-h-screen place-items-center px-5">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="grid mx-auto h-14 w-14 place-items-center rounded-full border-2 border-brass-500 font-[family-name:var(--font-display)] text-2xl text-brass-400">
            A
          </span>
          <h1 className="display mt-4 text-3xl text-paper">{site.name}</h1>
          <p className="accent mt-1 text-sm text-paper-dim">Staff Desk · Login</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
