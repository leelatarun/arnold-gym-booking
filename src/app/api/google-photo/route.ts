import { NextRequest } from "next/server";

/**
 * Proxies a Google Places photo so the API key never reaches the browser.
 * The `name` param is the photo resource name returned by the Places API,
 * e.g. "places/XXXX/photos/YYYY".
 */
export async function GET(req: NextRequest) {
  const name = req.nextUrl.searchParams.get("name");
  const key = process.env.GOOGLE_PLACES_API_KEY;

  if (!name || !name.startsWith("places/") || !key) {
    return new Response("Not found", { status: 404 });
  }

  const url = `https://places.googleapis.com/v1/${name}/media?maxHeightPx=900&maxWidthPx=900&key=${key}`;
  const res = await fetch(url, { next: { revalidate: 86400 } });

  if (!res.ok || !res.body) {
    return new Response("Upstream error", { status: 502 });
  }

  return new Response(res.body, {
    headers: {
      "Content-Type": res.headers.get("Content-Type") ?? "image/jpeg",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
