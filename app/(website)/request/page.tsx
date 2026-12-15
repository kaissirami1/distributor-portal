"use client";

import { useState } from "react";
import { site } from "@/lib/site";
import { clearRequest, removeFromRequest, setCases, useListReady, useRequestList, type RequestItem } from "@/lib/requestList";
import { MAX_CASES } from "@/lib/requestLimits";
import { Button, ButtonLink, Card, Field, TextAreaField } from "@/components/ui";

// The page title is set in ./layout.tsx (this file runs in the browser, so it can't set it)

export default function RequestPage() {
    const items = useRequestList();
    const ready = useListReady();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [sent, setSent] = useState<{ email: string; products: number; unavailable: number; copySent: boolean } | null>(null);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (loading) return;
        setLoading(true);
        setError("");

        const fields = Object.fromEntries(new FormData(e.currentTarget).entries());
        try {
            const res = await fetch("/api/request", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...fields, items: items.map(({ key, cases }) => ({ key, cases })) }),
            });
            const result = await res.json().catch(() => null);
            if (!res.ok || !result?.ok) {
                setError(result?.error ?? "Something went wrong. Please try again.");
            } else {
                setSent({ email: String(fields.email), products: items.length - result.unavailable, unavailable: result.unavailable, copySent: result.copySent });
                clearRequest();
                window.scrollTo(0, 0);
            }
        } catch {
            setError("We couldn't reach our website. Check your connection and try again.");
        }
        setLoading(false);
    }

    if (sent) {
        return (
            <section className="px-6 py-24 flex justify-center">
                <Card className="max-w-xl w-full text-center p-10 shadow-2xl">
                    <div className="w-16 h-16 rounded-full bg-green-900/40 border border-green-700 flex items-center justify-center mx-auto mb-5">
                        <span className="text-green-400 text-2xl">✓</span>
                    </div>
                    <h1 className="text-3xl font-bold mb-4">Request Sent</h1>
                    <p className="text-stone-300 mb-4">
                        Thank you! We received your request for {sent.products} product{sent.products === 1 ? "" : "s"} and will get back to you with pricing and availability.
                    </p>
                    {sent.unavailable > 0 && (
                        <p className="text-amber-300 text-sm mb-4">
                            {sent.unavailable} product{sent.unavailable === 1 ? " is" : "s are"} no longer available and {sent.unavailable === 1 ? "was" : "were"} left out.
                        </p>
                    )}
                    {sent.copySent && <p className="text-stone-400 text-sm mb-8">We emailed a copy to {sent.email}.</p>}
                    <ButtonLink href="/products">Back to Products</ButtonLink>
                </Card>
            </section>
        );
    }

    if (ready && items.length === 0) {
        return (
            <section className="px-6 py-24 text-center">
                <h1 className="text-4xl md:text-5xl font-bold mb-4">Your request is empty</h1>
                <p className="text-stone-400 mb-8">Press &ldquo;Add to Request&rdquo; on any product you&apos;d like to carry, then send us your list here.</p>
                <ButtonLink href="/products">Browse Products</ButtonLink>
            </section>
        );
    }

    return (
        <section className="px-4 sm:px-6 pt-10 pb-24">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-5xl md:text-6xl font-bold mb-3">My Request</h1>
                <p className="text-stone-300 mb-8">Check your list, tell us who you are, and we&apos;ll get back to you with pricing and availability.</p>

                <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_26rem] gap-8 items-start">
                    <Card className="p-5 md:p-6">
                        <div className="flex items-center justify-between gap-4 mb-2">
                            <h2 className="text-xl font-semibold text-gold-light">{items.length} product{items.length === 1 ? "" : "s"}</h2>
                            <ButtonLink href="/products" variant="outline" size="sm">+ Add more</ButtonLink>
                        </div>
                        <ul className="divide-y divide-gold/10">
                            {items.map((item) => <RequestRow key={item.key} item={item} />)}
                        </ul>
                    </Card>

                    <Card className="p-5 md:p-6 lg:sticky lg:top-28">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <h2 className="text-xl font-semibold text-gold-light">Your Information</h2>
                            <Field label="Full Name" name="name" required maxLength={100} autoComplete="name" />
                            <Field label="Store / Business Name" name="storeName" required maxLength={150} autoComplete="organization" />
                            <Field label="Email" name="email" type="email" required maxLength={200} autoComplete="email" />
                            <Field label="Phone Number" name="phone" type="tel" maxLength={50} autoComplete="tel" />
                            <Field label="Store Location" name="location" maxLength={200} placeholder="City, or full address" />
                            <TextAreaField label="Notes" name="notes" rows={3} maxLength={3000} placeholder="Anything else we should know?" />
                            {/* Hidden from people; spam programs fill it in and get turned away */}
                            <input type="text" name="extra" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

                            {error && (
                                <p role="alert" className="text-red-400 text-sm">
                                    {error} You can also email <a href={`mailto:${site.email}`} className="underline">{site.email}</a> or call {site.phone}.
                                </p>
                            )}

                            <Button type="submit" size="lg" disabled={loading || items.length === 0} className="w-full">
                                {loading ? "Sending..." : "Send My Request"}
                            </Button>
                            <p className="text-xs text-stone-500 text-center">This is a request, not an order. You don&apos;t pay anything now.</p>
                        </form>
                    </Card>
                </div>
            </div>
        </section>
    );
}

// One product on the list, with how many cases
function RequestRow({ item }: { item: RequestItem }) {
    const name = [item.brand, item.name].filter(Boolean).join(" ");
    const stepper = "w-9 sm:w-10 h-10 text-lg text-gold hover:bg-gold/10 transition disabled:opacity-30";

    return (
        <li className="py-4 flex gap-3 sm:gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 shrink-0 rounded-xl overflow-hidden bg-white">
                {item.image && <img src={item.image} alt="" className="w-full h-full object-contain" />}
            </div>
            <div className="flex-1 min-w-0 sm:flex sm:items-center sm:gap-4">
                <div className="flex-1 min-w-0">
                    {item.brand && <p className="text-xs uppercase tracking-wider text-stone-400">{item.brand}</p>}
                    <p className="font-semibold leading-snug text-gold-light">{item.name}</p>
                    {item.pack && <p className="text-sm text-stone-400">{item.pack}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 mt-3 sm:mt-0">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center rounded-full border border-gold/20 overflow-hidden">
                            <button type="button" aria-label={`One case less of ${name}`} disabled={item.cases <= 1} onClick={() => setCases(item.key, item.cases - 1)} className={stepper}>−</button>
                            <CasesInput item={item} name={name} />
                            <button type="button" aria-label={`One case more of ${name}`} disabled={item.cases >= MAX_CASES} onClick={() => setCases(item.key, item.cases + 1)} className={stepper}>+</button>
                        </div>
                        <span className="text-sm text-stone-400 w-10">case{item.cases === 1 ? "" : "s"}</span>
                    </div>
                    <button type="button" aria-label={`Remove ${name}`} onClick={() => removeFromRequest(item.key)} className="text-sm text-stone-500 hover:text-red-400 underline py-2">Remove</button>
                </div>
            </div>
        </li>
    );
}

// The box can be empty while a new number is being typed; leaving it empty brings back the last number
function CasesInput({ item, name }: { item: RequestItem; name: string }) {
    const [typing, setTyping] = useState<string | null>(null);
    return (
        <input
            inputMode="numeric"
            aria-label={`Cases of ${name}`}
            value={typing ?? item.cases}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
                setTyping(digits);
                if (Number(digits) > 0) setCases(item.key, Number(digits));
            }}
            onBlur={() => setTyping(null)}
            className="w-10 sm:w-12 h-10 bg-transparent text-center text-base focus:outline-none focus:bg-gold/10"
        />
    );
}
