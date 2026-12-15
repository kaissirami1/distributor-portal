import { catalogPhotoSource } from "@/lib/catalogData";

// One product's photo, from our own web address (see photoUrl in lib/catalogData.ts for why).
// Saved by browsers and by Vercel for a year, so each photo is only fetched once in a while.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const id = Number((await params).id);
    const source = Number.isSafeInteger(id) && id > 0 && id < 2 ** 31 ? await catalogPhotoSource(id) : null;
    if (!source) return new Response("Not found", { status: 404 });

    const photo = await fetch(source, { cache: "no-store", signal: AbortSignal.timeout(10_000) }).catch(() => null);
    if (!photo?.ok || !photo.headers.get("content-type")?.startsWith("image/")) return new Response("Photo unavailable", { status: 502 });

    return new Response(await photo.arrayBuffer(), {
        headers: {
            "Content-Type": photo.headers.get("content-type")!,
            "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
        },
    });
}
