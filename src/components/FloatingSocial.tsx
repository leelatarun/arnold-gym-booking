import { site, whatsappLink } from "@/lib/config";
import { WhatsAppIcon, InstagramIcon } from "./Icons";

export function FloatingSocial() {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3">
      <a
        href={whatsappLink(`Hi ${site.name}, I'd like to know about membership.`)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="grid h-12 w-12 place-items-center rounded-full bg-[#25D366] text-iron-950 shadow-lg shadow-black/40 transition-transform hover:scale-110"
      >
        <WhatsAppIcon className="h-6 w-6" />
      </a>
      <a
        href={site.instagram}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Follow on Instagram"
        className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-tr from-amber-500 via-rust-500 to-purple-600 text-white shadow-lg shadow-black/40 transition-transform hover:scale-110"
      >
        <InstagramIcon className="h-6 w-6" />
      </a>
    </div>
  );
}
