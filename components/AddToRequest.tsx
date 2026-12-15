"use client";

import { addToRequest, removeFromRequest, useRequestList, type RequestItem } from "@/lib/requestList";

// The button on every product: adds it to the visitor's request list, or takes it off again
export function AddToRequest({ product }: { product: Omit<RequestItem, "cases"> }) {
    const added = useRequestList().some((i) => i.key === product.key);
    const name = [product.brand, product.name].filter(Boolean).join(" ");

    return (
        <button
            type="button"
            aria-pressed={added}
            aria-label={added ? `Remove ${name} from your request` : `Add ${name} to your request`}
            onClick={() => (added ? removeFromRequest(product.key) : addToRequest(product))}
            className={`mt-3 sm:mt-4 w-full text-center border px-1 sm:px-4 py-2.5 rounded-xl text-[0.8rem] sm:text-sm font-semibold whitespace-nowrap transition ${added
                ? "bg-gold text-black border-gold hover:bg-gold-light"
                : "bg-gold/10 border-gold/20 text-gold hover:bg-gold/20"}`}
        >
            {added ? "✓ Added" : "+ Add to Request"}
        </button>
    );
}
