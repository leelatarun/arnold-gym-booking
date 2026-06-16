import { site, whatsappLink } from "@/lib/config";
import { WhatsAppIcon, InstagramIcon, PhoneIcon } from "./Icons";

export function Visit() {
  return (
    <section id="visit" className="mx-auto max-w-6xl px-5 py-20">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <p className="eyebrow mb-4">Come Train</p>
          <h2 className="display text-4xl text-paper md:text-5xl">
            Visit The <span className="text-rust-400">Iron House</span>
          </h2>
          <p className="accent mt-5 text-paper-dim">
            Walk in for a tour any day. Message us and we&apos;ll set you up
            with a free trial session.
          </p>

          <dl className="mt-8 space-y-4 text-paper-dim">
            <div>
              <dt className="accent text-xs uppercase tracking-widest text-brass-500">
                Address
              </dt>
              <dd className="text-lg text-paper">{site.address}</dd>
            </div>
            <div>
              <dt className="accent text-xs uppercase tracking-widest text-brass-500">
                Phone
              </dt>
              <dd className="text-lg text-paper">{site.phone}</dd>
            </div>
            <div>
              <dt className="accent text-xs uppercase tracking-widest text-brass-500">
                Hours
              </dt>
              <dd className="text-lg text-paper">Mon–Sun · 6:00 AM – 11:00 PM</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col justify-center gap-4">
          <a
            href={whatsappLink(`Hi ${site.name}, I'd like a free trial session.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="iron-card flex items-center gap-4 rounded-sm p-5 transition hover:border-[#25D366]/60"
          >
            <span className="grid h-12 w-12 place-items-center rounded-full bg-[#25D366] text-iron-950">
              <WhatsAppIcon className="h-6 w-6" />
            </span>
            <span>
              <span className="block font-[family-name:var(--font-heading)] uppercase tracking-wide text-paper">
                Chat on WhatsApp
              </span>
              <span className="accent text-sm text-paper-dim">
                Quick replies, book a trial
              </span>
            </span>
          </a>

          <a
            href={site.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="iron-card flex items-center gap-4 rounded-sm p-5 transition hover:border-rust-500/60"
          >
            <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-tr from-amber-500 via-rust-500 to-purple-600 text-white">
              <InstagramIcon className="h-6 w-6" />
            </span>
            <span>
              <span className="block font-[family-name:var(--font-heading)] uppercase tracking-wide text-paper">
                Follow on Instagram
              </span>
              <span className="accent text-sm text-paper-dim">
                Transformations & gym life
              </span>
            </span>
          </a>

          <a
            href={`tel:${site.phone.replace(/\s/g, "")}`}
            className="iron-card flex items-center gap-4 rounded-sm p-5 transition hover:border-brass-500/60"
          >
            <span className="grid h-12 w-12 place-items-center rounded-full bg-brass-500 text-iron-950">
              <PhoneIcon className="h-6 w-6" />
            </span>
            <span>
              <span className="block font-[family-name:var(--font-heading)] uppercase tracking-wide text-paper">
                Call The Desk
              </span>
              <span className="accent text-sm text-paper-dim">{site.phone}</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
