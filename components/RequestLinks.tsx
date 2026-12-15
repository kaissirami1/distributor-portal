"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRequestList } from "@/lib/requestList";

// The cart button in the top menu, with how many products are in the request
export function RequestCartLink() {
    const count = useRequestList().length;
    return (
        <Link
            href="/request"
            aria-label={`My request: ${count} product${count === 1 ? "" : "s"}`}
            className="relative p-2 text-gray-300 hover:text-white transition"
        >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
                <path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6" />
                <circle cx="9.5" cy="20" r="1.2" />
                <circle cx="17" cy="20" r="1.2" />
            </svg>
            {count > 0 && (
                <span className="absolute -top-0.5 -right-1 min-w-5 h-5 px-1 rounded-full bg-gold text-black text-xs font-bold flex items-center justify-center">{count}</span>
            )}
        </Link>
    );
}

// The bar at the bottom of the screen once something is in the request, so the next step is always in reach
export function RequestBar() {
    const count = useRequestList().length;
    const pathname = usePathname();
    if (count === 0 || pathname === "/request") return null;
    return (
        <div className="sticky bottom-0 z-40 px-4 pb-4 pt-2 pointer-events-none">
            <Link
                href="/request"
                className="pointer-events-auto max-w-xl mx-auto flex items-center justify-between gap-3 rounded-full bg-gold text-black pl-5 sm:pl-6 pr-2 py-2 shadow-2xl hover:bg-gold-light transition"
            >
                <span className="font-semibold">{count} product{count === 1 ? "" : "s"}<span className="hidden sm:inline"> in your request</span></span>
                <span className="rounded-full bg-black text-white px-5 py-2.5 text-sm font-semibold whitespace-nowrap">Review &amp; Send →</span>
            </Link>
        </div>
    );
}
