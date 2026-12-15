"use client";

import { useSyncExternalStore } from "react";
import { MAX_CASES, MAX_ITEMS } from "./requestLimits";

// ─────────────────────────────────────────────────────────────────────────────
// The visitor's request list: the products they picked to ask us about.
// It's kept in their own browser, so it's still there if they leave and come back.
// Nothing reaches us until they press "Send My Request" (app/(website)/request).
// ─────────────────────────────────────────────────────────────────────────────

export type RequestItem = {
    key: string;
    name: string;
    brand: string | null;
    pack: string | null;
    image: string | null;
    cases: number;
};

const STORAGE_KEY = "makram-request";
const EMPTY: RequestItem[] = [];

let items: RequestItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
    loaded = true;
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
        items = Array.isArray(saved) ? saved.filter((i) => i && typeof i.key === "string" && typeof i.name === "string") : EMPTY;
    } catch {
        items = EMPTY; // storage is blocked or damaged: start with an empty list
    }
}

function save(next: RequestItem[]) {
    items = next;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
        // storage is blocked (private browsing): the list still works until the page is closed
    }
    listeners.forEach((tell) => tell());
}

function subscribe(tell: () => void) {
    listeners.add(tell);
    // Changed in another tab
    const onStorage = (e: StorageEvent) => {
        if (e.key !== STORAGE_KEY) return;
        load();
        tell();
    };
    window.addEventListener("storage", onStorage);
    return () => {
        listeners.delete(tell);
        window.removeEventListener("storage", onStorage);
    };
}

function current() {
    if (!loaded) load();
    return items;
}

export const useRequestList = () => useSyncExternalStore(subscribe, current, () => EMPTY);

// False while the page is first loading, before the visitor's saved list can be read
export const useListReady = () => useSyncExternalStore(subscribe, () => true, () => false);

export function addToRequest(item: Omit<RequestItem, "cases">) {
    if (current().some((i) => i.key === item.key) || current().length >= MAX_ITEMS) return;
    save([...current(), { ...item, cases: 1 }]);
}

export const removeFromRequest = (key: string) => save(current().filter((i) => i.key !== key));

export const setCases = (key: string, cases: number) =>
    save(current().map((i) => (i.key === key ? { ...i, cases: Math.min(MAX_CASES, Math.max(1, Math.round(cases) || 1)) } : i)));

export const clearRequest = () => save(EMPTY);
