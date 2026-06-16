import type { Metadata } from "next";
import { Anton, Oswald, Special_Elite, EB_Garamond } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/config";

const display = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--ff-display",
  display: "swap",
});
const heading = Oswald({
  subsets: ["latin"],
  variable: "--ff-heading",
  display: "swap",
});
const accent = Special_Elite({
  weight: "400",
  subsets: ["latin"],
  variable: "--ff-accent",
  display: "swap",
});
const body = EB_Garamond({
  subsets: ["latin"],
  variable: "--ff-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${site.name} — ${site.tagline}`,
  description:
    "Old-school iron gym. Heavy plates, real coaching, honest pricing. Join Arnold Gym and train where strength is built the hard way.",
  openGraph: {
    title: `${site.name} — ${site.tagline}`,
    description:
      "Old-school iron gym. Heavy plates, real coaching, honest pricing.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${heading.variable} ${accent.variable} ${body.variable} h-full`}
    >
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
