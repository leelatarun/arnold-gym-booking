/** Site-wide configuration, sourced from env with sensible fallbacks. */

export const site = {
  name: "Arnold Gym",
  tagline: "Iron Sharpens Iron — Since The Old Days",
  establishedNote: "Old-school strength. No shortcuts.",
  phone: process.env.NEXT_PUBLIC_GYM_PHONE || "+91 98765 43210",
  address: process.env.NEXT_PUBLIC_GYM_ADDRESS || "Main Road, Your City",
  instagram:
    process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://instagram.com/arnoldgym",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210",
};

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const hasGoogleReviews = () =>
  Boolean(process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACE_ID);
