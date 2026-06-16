"use client";

import { useState } from "react";
import Link from "next/link";
import { site } from "@/lib/config";

const links = [
  { href: "/#about", label: "The Gym" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#gallery", label: "Gallery" },
  { href: "/#reviews", label: "Reviews" },
  { href: "/#visit", label: "Visit" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-brass-600/30 bg-iron-950/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-brass-500 text-brass-400 font-[family-name:var(--font-display)] text-xl">
            A
          </span>
          <span className="leading-none">
            <span className="block font-[family-name:var(--font-display)] text-xl tracking-wide text-paper group-hover:text-brass-300">
              {site.name}
            </span>
            <span className="accent block text-[0.6rem] tracking-[0.3em] text-brass-500">
              EST. IRON
            </span>
          </span>
        </Link>

        <ul className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="font-[family-name:var(--font-heading)] text-sm uppercase tracking-widest text-paper-dim transition-colors hover:text-brass-300"
              >
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <Link href="/join" className="btn-iron rounded-sm px-4 py-2 text-sm">
              Join Now
            </Link>
          </li>
        </ul>

        <button
          className="text-brass-300 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          <span className="block h-0.5 w-7 bg-current" />
          <span className="mt-1.5 block h-0.5 w-7 bg-current" />
          <span className="mt-1.5 block h-0.5 w-7 bg-current" />
        </button>
      </nav>

      {open && (
        <ul className="space-y-1 border-t border-brass-600/20 bg-iron-950 px-5 py-4 md:hidden">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className="block py-2 font-[family-name:var(--font-heading)] text-sm uppercase tracking-widest text-paper-dim"
              >
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <Link
              href="/join"
              onClick={() => setOpen(false)}
              className="btn-iron mt-2 block rounded-sm px-4 py-2 text-center text-sm"
            >
              Join Now
            </Link>
          </li>
        </ul>
      )}
    </header>
  );
}
