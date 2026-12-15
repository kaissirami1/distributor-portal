import { site } from "@/lib/site";
import type { CatalogItem } from "@/lib/catalog";

// Pre-filled email a retailer sends when they click "Request this Product"
function requestLink(product: CatalogItem) {
    const name = [product.brand, product.name].filter(Boolean).join(" ");
    const subject = `Product Request: ${name}`;
    const body = `Hi ${site.name},\n\nI am interested in carrying ${name}${product.pack ? ` (${product.pack})` : ""} in my store.\n\nPlease send me more information about pricing and availability.\n\nThank you.`;
    return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// One product in the catalog grid (homepage and products page)
export function ProductCard({ product }: { product: CatalogItem }) {
    return (
        <div className="bg-white/[0.04] border border-gold/10 rounded-3xl overflow-hidden hover:border-gold/25 transition group flex flex-col">
            <div className={`aspect-[4/3] overflow-hidden flex items-center justify-center ${product.image ? "bg-white" : "bg-black/40"}`}>
                {product.image ? (
                    <img
                        src={product.image}
                        alt={[product.brand, product.name].filter(Boolean).join(" ")}
                        loading="lazy"
                        className="w-full h-full object-contain group-hover:scale-105 transition duration-500"
                    />
                ) : (
                    <span className="text-stone-700 text-sm">No image</span>
                )}
            </div>
            <div className="p-5 flex flex-col flex-1">
                <span className="inline-block text-xs text-gold-dark/70 border border-gold-dark/20 rounded-full px-3 py-0.5 mb-3 self-start">
                    {product.origin ?? product.category}
                </span>
                {product.brand && <p className="text-xs uppercase tracking-wider text-stone-400 mb-1">{product.brand}</p>}
                <h3 className="font-semibold text-lg leading-snug text-gold-light mb-2">{product.name}</h3>
                <p className="text-stone-400 text-sm leading-relaxed flex-1">{product.description ?? product.pack}</p>
                <a
                    href={requestLink(product)}
                    className="mt-4 w-full text-center bg-gold/10 border border-gold/20 text-gold px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gold/20 transition"
                >
                    Request this Product
                </a>
            </div>
        </div>
    );
}
