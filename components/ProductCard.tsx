import type { CatalogItem } from "@/lib/catalog";
import { AddToRequest } from "@/components/AddToRequest";

// One product in the catalog grid (homepage and products page)
export function ProductCard({ product }: { product: CatalogItem }) {
    return (
        <div className="bg-white/[0.04] border border-gold/10 rounded-2xl sm:rounded-3xl overflow-hidden hover:border-gold/25 transition group flex flex-col min-w-0">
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
            <div className="p-3 sm:p-5 flex flex-col flex-1">
                <span className="hidden sm:inline-block text-xs text-gold-dark/70 border border-gold-dark/20 rounded-full px-3 py-0.5 mb-3 self-start">
                    {product.origin ?? product.category}
                </span>
                {product.brand && <p className="text-[0.7rem] sm:text-xs uppercase tracking-wider text-stone-400 mb-1 truncate">{product.brand}</p>}
                <h3 className="font-semibold text-[0.95rem] sm:text-lg leading-snug text-gold-light mb-1.5 sm:mb-2 break-words">{product.name}</h3>
                <p className="text-stone-400 text-xs sm:text-sm leading-relaxed flex-1">{product.description ?? product.pack}</p>
                <AddToRequest product={{ key: product.key, name: product.name, brand: product.brand, pack: product.pack, image: product.image }} />
            </div>
        </div>
    );
}
