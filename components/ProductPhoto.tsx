"use client";

import { useState } from "react";

const MAX_TRIES = 3;

// A product photo that tries again when it fails to load, so a slow moment doesn't leave an
// empty box. If it still fails, it says so instead.
export function ProductPhoto({ src, alt }: { src: string | null; alt: string }) {
    const [tries, setTries] = useState(0);

    if (!src || tries >= MAX_TRIES) return <span className="text-stone-500 text-xs sm:text-sm">Photo coming soon</span>;

    // Compares with the try that failed, so one failure reported twice only counts once
    const tryAgain = () => setTimeout(() => setTries((now) => (now === tries ? now + 1 : now)), 1000 * (tries + 1));

    return (
        <img
            key={tries}
            // Catches a photo that failed before the page finished starting up
            ref={(img) => { if (img?.complete && img.naturalWidth === 0) tryAgain(); }}
            src={tries ? `${src}${src.includes("?") ? "&" : "?"}try=${tries}` : src}
            alt={alt}
            loading="lazy"
            onError={tryAgain}
            className="w-full h-full object-contain group-hover:scale-105 transition duration-500"
        />
    );
}
