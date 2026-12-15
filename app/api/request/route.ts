import { NextRequest, NextResponse } from "next/server";
import { getCatalog } from "@/lib/catalogData";
import { ADMIN_EMAIL, sendEmail } from "@/lib/email";
import { requestEmailToStore, requestEmailToUs, type ProductRequest } from "@/lib/requestEmail";
import { MAX_CASES, MAX_ITEMS } from "@/lib/requestLimits";

// A store's product request, from the form on /request. It's emailed to us; nothing is saved on the website.

const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

export async function POST(req: NextRequest) {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return bad("Something went wrong. Please try again.");

    // One line of text from the form, without line breaks, cut to a sensible length
    const text = (field: string, max: number) => (typeof body[field] === "string" ? body[field].replace(/\s+/g, " ").trim().slice(0, max) : "");
    const name = text("name", 100);
    const storeName = text("storeName", 150);
    const email = text("email", 200);
    const phone = text("phone", 50);
    const location = text("location", 200);
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 3000) : "";

    // A box people can't see: only spam programs fill it in
    if (text("extra", 10)) return bad("We couldn't send your request. Please email or call us instead.");
    if (!name || !storeName || !email) return bad("Please fill in your name, store name and email.");
    if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return bad("That email address doesn't look right. Please check it.");

    // Only the product and number of cases come from the browser; names are looked up here
    const wanted = new Map<string, number>();
    for (const item of (Array.isArray(body.items) ? body.items : []).slice(0, MAX_ITEMS)) {
        if (typeof item?.key !== "string") continue;
        wanted.set(item.key, Math.min(MAX_CASES, Math.max(1, Math.round(Number(item.cases)) || 1)));
    }
    if (wanted.size === 0) return bad("Your request is empty. Add a product first.");

    try {
        const catalog = new Map((await getCatalog()).map((p) => [p.key, p]));
        const lines = [...wanted].flatMap(([key, cases]) => {
            const product = catalog.get(key);
            return product ? [{ product, cases }] : [];
        });
        const unavailable = wanted.size - lines.length;
        if (lines.length === 0) return bad("These products aren't available anymore. Please pick others from our products page.");

        const request: ProductRequest = { name, storeName, email, phone, location, notes, lines, unavailable };

        // Our copy is the only record of the request, so if it can't be sent the store has to know
        const sent = await sendEmail({ to: ADMIN_EMAIL, replyTo: email, ...requestEmailToUs(request) });
        if (sent?.error) throw new Error(`${sent.error.name}: ${sent.error.message}`);

        // Their copy is a courtesy: the request already went through
        const copy = await sendEmail({ to: email, ...requestEmailToStore(request) }).catch((err) => ({ error: err }));
        if (copy?.error) console.error("Request confirmation email error:", copy.error);

        return NextResponse.json({ ok: true, unavailable, copySent: !copy?.error });
    } catch (err) {
        console.error("Product request error:", err);
        return NextResponse.json({ error: "We couldn't send your request. Please try again in a minute." }, { status: 500 });
    }
}
