import Link from "next/link";
import { site, whatsappLink } from "@/lib/config";
import { WhatsAppIcon, InstagramIcon } from "./Icons";

export function Footer() {
  return (
    <footer className="border-t-2 border-brass-600/30 bg-iron-950 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 text-center md:flex-row md:justify-between md:text-left">
        <div>
          <span className="display text-2xl text-paper">{site.name}</span>
          <p className="accent mt-1 text-sm text-paper-dim">
            {site.establishedNote}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="grid h-10 w-10 place-items-center rounded-full border border-brass-600/40 text-brass-300 hover:bg-brass-500 hover:text-iron-950"
          >
            <WhatsAppIcon />
          </a>
          <a
            href={site.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="grid h-10 w-10 place-items-center rounded-full border border-brass-600/40 text-brass-300 hover:bg-brass-500 hover:text-iron-950"
          >
            <InstagramIcon />
          </a>
          <Link
            href="/admin"
            className="accent text-xs uppercase tracking-widest text-paper-dim/60 hover:text-brass-300"
          >
            Staff Login
          </Link>
        </div>
      </div>
      <p className="accent mt-8 text-center text-xs text-paper-dim/50">
        © {new Date().getFullYear()} {site.name}. Iron sharpens iron.
      </p>
    </footer>
  );
}
