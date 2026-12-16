import "server-only";
import { prisma } from "./prisma";
import { categorize, readCatalogName, type CatalogItem } from "./catalog";

// ─────────────────────────────────────────────────────────────────────────────
// Loads the products shown on the website:
//   1. products added by hand in Admin → Products
//   2. everything in our supplier's catalog that has a photo (Admin → Lipari → Products)
// Only the fields in CatalogItem leave this file: never the supplier's name,
// item numbers, costs or prices.
// ─────────────────────────────────────────────────────────────────────────────

const FROM_SUPPLIER = {
    seller: { name: { contains: "Lipari", mode: "insensitive" as const } },
    image: { not: null },
};

// Photos we don't show (by supplier item number): the product is listed without a photo until
// there's a better one
const HIDDEN_PHOTOS = new Set([
    "501428", // another website's name is printed across it
    "503075", // the supplier's picture is an empty white box
]);

// Our Cloudinary photo addresses contain the supplier's name, so the website uses its own
// address for each photo instead (app/(website)/products/photo/[id]). The version makes
// browsers load a new photo when it's replaced.
const photoUrl = (id: number, image: string) => `/products/photo/${id}?v=${image.match(/\/v(\d+)\//)?.[1] ?? "1"}`;

export async function getCatalog(): Promise<CatalogItem[]> {
    const [own, supplied] = await Promise.all([
        prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.inventoryItem.findMany({ where: FROM_SUPPLIER, select: { id: true, name: true, sku: true, image: true } }),
    ]);

    return [
        ...own.map((p) => ({
            key: `p${p.id}`,
            name: p.name,
            brand: null,
            category: categorize(p.name),
            pack: null,
            description: p.description,
            origin: p.origin,
            image: p.image,
        })),
        ...supplied
            .map((item) => ({
                key: `i${item.id}`,
                ...readCatalogName(item.name),
                description: null,
                origin: null,
                image: HIDDEN_PHOTOS.has(item.sku ?? "") ? null : photoUrl(item.id, item.image!),
            }))
            .sort((a, b) => a.name.localeCompare(b.name) || (a.brand ?? "").localeCompare(b.brand ?? "")),
    ];
}

// The real address of one product's photo, made smaller for the website
export async function catalogPhotoSource(id: number): Promise<string | null> {
    const item = await prisma.inventoryItem.findFirst({ where: { id, ...FROM_SUPPLIER }, select: { sku: true, image: true } });
    if (HIDDEN_PHOTOS.has(item?.sku ?? "")) return null;
    if (!item?.image?.startsWith("https://res.cloudinary.com/")) return null;
    return item.image.replace("/image/upload/", "/image/upload/w_600,h_450,c_pad,b_white,q_auto,f_jpg/");
}
