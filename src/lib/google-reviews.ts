import { hasGoogleReviews } from "./config";

export type GoogleReview = {
  author: string;
  rating: number;
  text: string;
  relativeTime: string;
  profilePhoto?: string;
};

export type GooglePhoto = {
  /** URL to render — proxied through our own route so the API key stays server-side. */
  url: string;
  attribution?: string;
};

export type GoogleData = {
  rating: number;
  total: number;
  reviews: GoogleReview[];
  photos: GooglePhoto[];
  usingFallback: boolean;
};

const FIELD_MASK = [
  "displayName",
  "rating",
  "userRatingCount",
  "reviews.rating",
  "reviews.text",
  "reviews.authorAttribution",
  "reviews.relativePublishTimeDescription",
  "photos.name",
  "photos.authorAttributions",
].join(",");

/**
 * Fetch reviews + photos from the Google Places API (New).
 * Cached for a day. Falls back to sample data when no key is configured so the
 * site is fully functional out of the box.
 */
export async function getGoogleData(): Promise<GoogleData> {
  if (!hasGoogleReviews()) return fallbackData();

  const placeId = process.env.GOOGLE_PLACE_ID!;
  const key = process.env.GOOGLE_PLACES_API_KEY!;

  try {
    const res = await fetch(
      `https://places.googleapis.com/v1/places/${placeId}`,
      {
        headers: {
          "X-Goog-Api-Key": key,
          "X-Goog-FieldMask": FIELD_MASK,
        },
        next: { revalidate: 86400 }, // 24h
      },
    );

    if (!res.ok) {
      console.error("Google Places error", res.status, await res.text());
      return fallbackData();
    }

    const data = await res.json();

    const reviews: GoogleReview[] = (data.reviews ?? []).map((r: any) => ({
      author: r.authorAttribution?.displayName ?? "A member",
      rating: r.rating ?? 5,
      text: r.text?.text ?? "",
      relativeTime: r.relativePublishTimeDescription ?? "",
      profilePhoto: r.authorAttribution?.photoUri,
    }));

    const photos: GooglePhoto[] = (data.photos ?? [])
      .slice(0, 12)
      .map((p: any) => ({
        url: `/api/google-photo?name=${encodeURIComponent(p.name)}`,
        attribution: p.authorAttributions?.[0]?.displayName,
      }));

    return {
      rating: data.rating ?? 5,
      total: data.userRatingCount ?? reviews.length,
      reviews,
      photos,
      usingFallback: false,
    };
  } catch (err) {
    console.error("Google Places fetch failed", err);
    return fallbackData();
  }
}

/** Sample reviews used until a Google API key + Place ID are configured. */
function fallbackData(): GoogleData {
  return {
    rating: 4.8,
    total: 214,
    usingFallback: true,
    reviews: [
      {
        author: "Rohit S.",
        rating: 5,
        text: "Been training here for 9 years. Old iron, real plates, no nonsense. The kind of gym they don't build anymore.",
        relativeTime: "2 months ago",
      },
      {
        author: "Aisha K.",
        rating: 5,
        text: "Heavy dumbbells up to 50kg, proper power racks and trainers who actually correct your form. Worth every rupee.",
        relativeTime: "3 weeks ago",
      },
      {
        author: "Vikram P.",
        rating: 4,
        text: "Classic hardcore gym. Equipment is well maintained despite being decades old. Great community of lifters.",
        relativeTime: "1 month ago",
      },
      {
        author: "Sneha M.",
        rating: 5,
        text: "Affordable, honest and motivating. The walls are covered in old bodybuilding posters — love the vibe.",
        relativeTime: "5 days ago",
      },
    ],
    photos: [],
  };
}
