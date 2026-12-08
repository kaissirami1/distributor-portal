import { randomBytes, randomInt } from "node:crypto";
import { prisma } from "./prisma";

// ─────────────────────────────────────────────────────────────────────────────
// Admin → Lipari: selling Lipari Distributions' products to stores.
// Each product we order is its own purchase order (PO) with its own delivery
// barcode (DO), or several products for one store share one mixed pallet
// (one PO, one DO). Lipari ships the pallets to our 3PL warehouse, the 3PL scans
// the barcode and delivers to the store, the store pays us, and we pay Lipari.
// Lipari never sees which store an order is for, or what we charge.
// ─────────────────────────────────────────────────────────────────────────────

// The seller this section is for (matched by name, so renaming "Lipari Foods" ↔ "Lipari Distributions" is fine)
export async function getLipari() {
    return prisma.seller.findFirst({ where: { name: { contains: "Lipari", mode: "insensitive" } }, orderBy: { id: "asc" } });
}

export const LIPARI_STEPS = [
    { key: "draft", label: "Not sent", badge: "bg-zinc-800 text-zinc-300" },
    { key: "sent", label: "Sent to Lipari", badge: "bg-blue-900/50 text-blue-300" },
    { key: "confirmed", label: "Lipari confirmed", badge: "bg-purple-900/50 text-purple-300" },
    { key: "shipped", label: "On the way to the 3PL", badge: "bg-amber-900/50 text-amber-300" },
    { key: "received", label: "At the 3PL", badge: "bg-amber-900/50 text-amber-300" },
    { key: "delivered", label: "Delivered to store", badge: "bg-green-900/50 text-green-400" },
    { key: "cancelled", label: "Cancelled", badge: "bg-zinc-800 text-zinc-500" },
] as const;

export const lipariStep = (status: string) => LIPARI_STEPS.find((s) => s.key === status) ?? LIPARI_STEPS[0];

// Orders still moving: not delivered and not cancelled
export const LIPARI_OPEN = ["draft", "sent", "confirmed", "shipped", "received"];

// The delivery barcode's value: random letters and digits that mean nothing on their own
// (no 0/O or 1/I, so it can also be read out loud if a scan fails)
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newDeliveryCode() {
    return Array.from({ length: 10 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join("");
}

// The private link for a group of orders' pallet labels (long and random, so it can't be guessed)
export const newBatchCode = () => randomBytes(18).toString("base64url");

// What the store owes us / we earn on one order (one product, or every product on a mixed pallet)
type MoneyLine = { cases: number; unitCost: number; salePrice: number | null };
export const orderMoney = (lines: MoneyLine | MoneyLine[] | undefined) => {
    const all = Array.isArray(lines) ? lines : lines ? [lines] : [];
    const cost = all.reduce((n, l) => n + l.cases * l.unitCost, 0);
    const sale = all.reduce((n, l) => n + l.cases * (l.salePrice ?? 0), 0);
    return { cost, sale, profit: sale - cost };
};

// A mixed pallet: one store, several products on one pallet, one purchase order and one barcode.
// Lipari's minimum order is one pallet (about 1,500 lb).
export const isMixed = (lines: unknown[]) => lines.length > 1;
export const orderCases = (lines: { cases: number }[]) => lines.reduce((n, l) => n + l.cases, 0);
export const orderTitle = (lines: { itemName: string }[]) => (lines.length > 1 ? `Mixed pallet: ${lines.length} products` : lines[0]?.itemName ?? "—");
// How many pallet labels an order gets: a mixed pallet or an order by the case gets one
export const palletCount = (lines: { pallets: number | null }[]) => (lines.length === 1 ? Math.max(1, lines[0].pallets ?? 1) : 1);

// A store's or 3PL's address on one line, skipping a part that's already in it (e.g. a store named "…, Anaheim" in Anaheim)
export const oneLine = (...parts: (string | null | undefined)[]) =>
    parts.map((p) => p?.trim()).filter((p): p is string => Boolean(p))
        .filter((p, i, all) => !all.slice(0, i).some((earlier) => earlier.toLowerCase().includes(p.toLowerCase())))
        .join(", ");
