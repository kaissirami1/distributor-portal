import { getCatalog } from "@/lib/catalogData";
import { CATALOG_CATEGORIES, searchCatalog } from "@/lib/catalog";
import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui";
import { FilterSelect } from "@/components/FilterSelect";
import { ProductCard } from "@/components/ProductCard";

type PageProps = {
    searchParams: Promise<{
        q?: string;
        category?: string;
        brand?: string;
        sort?: string;
        page?: string;
    }>;
};

export const metadata = {
    title: "Our Products",
};

// ── Page ────────────────────────────────────────────────────────────────────

const PER_PAGE = 16;

// Which page numbers to show: the first, the last, and the ones around the current page (0 = "…")
function pageNumbers(page: number, pages: number) {
    const near = [1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages);
    const numbers = [...new Set(near)].sort((a, b) => a - b);
    return numbers.flatMap((n, i) => (i > 0 && n - numbers[i - 1] > 1 ? [0, n] : [n]));
}

// A web address can repeat a filter (?brand=a&brand=b); use the first one
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

// How many products there are for each value, e.g. { Coffee: 36, Tea: 93 }
function countBy<T>(items: T[], value: (item: T) => string | null) {
    const counts = new Map<string, number>();
    for (const item of items) {
        const key = value(item);
        if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
}

export default async function ProductsPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const search = first(params.q).slice(0, 100);
    const category = first(params.category);
    const brand = first(params.brand);
    const sort = first(params.sort) === "brand" ? "brand" : "name";

    const catalog = await getCatalog();
    const found = searchCatalog(catalog, search);

    // Each filter's counts follow the other filter, so a choice never leads to an empty page
    const categoryCounts = countBy(found.filter((p) => !brand || p.brand === brand), (p) => p.category);
    const brandCounts = countBy(found.filter((p) => !category || p.category === category), (p) => p.brand);
    const categories = CATALOG_CATEGORIES.filter((c) => categoryCounts.has(c) || c === category);
    const brands = [...new Set([...brandCounts.keys(), ...(brand ? [brand] : [])])].sort((a, b) => a.localeCompare(b));

    const products = found.filter((p) => (!category || p.category === category) && (!brand || p.brand === brand));
    if (sort === "brand") products.sort((a, b) => (a.brand ?? "~").localeCompare(b.brand ?? "~") || a.name.localeCompare(b.name));

    const pages = Math.max(1, Math.ceil(products.length / PER_PAGE));
    const page = Math.min(pages, Math.max(1, Math.floor(Number(first(params.page))) || 1));
    const shown = products.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    const filtered = Boolean(search || category || brand);

    // A link to this page with some of the filters changed, keeping the rest
    function linkTo(changes: { category?: string; page?: number }) {
        const next = new URLSearchParams();
        const nextCategory = changes.category ?? category;
        if (search) next.set("q", search);
        if (nextCategory) next.set("category", nextCategory);
        if (brand) next.set("brand", brand);
        if (sort !== "name") next.set("sort", sort);
        if (changes.page && changes.page > 1) next.set("page", String(changes.page));
        return `/products${next.size ? `?${next}` : ""}#products`;
    }

    const pill = (active: boolean) =>
        `px-4 py-1.5 rounded-full text-sm border transition ${active
            ? "bg-gold text-black border-gold"
            : "border-gold/20 text-stone-400 hover:border-gold/40 hover:text-white"}`;

    return (
        <>
            {/* Headline: kept short so the filters and products are on screen right away */}
            <header className="px-6 pt-8 md:pt-10 pb-6 text-center">
                <h1 className="text-[2.75rem] sm:text-7xl lg:text-8xl font-bold leading-[1.02] tracking-tight">
                    What We <span className="text-gold-light/80">Distribute</span>
                </h1>
            </header>

            {/* Search and filters */}
            <section id="products" className="px-4 sm:px-6 pb-6 pt-2 scroll-mt-24">
                <div className="max-w-6xl mx-auto">
                    <form action="/products#products" method="GET" className="grid gap-3 grid-cols-2 lg:grid-cols-[minmax(0,1fr)_13rem_13rem_10rem_auto] mb-4">
                        <input
                            name="q"
                            type="search"
                            defaultValue={search}
                            placeholder="Search: tahini, basmati, Cortas..."
                            aria-label="Search products"
                            className="input rounded-full px-5 col-span-2 lg:col-span-1"
                        />
                        <FilterSelect key={`c-${category}`} name="category" defaultValue={category} aria-label="Category" className="input rounded-full px-4">
                            <option value="">All categories</option>
                            {categories.map((c) => <option key={c} value={c}>{c} ({categoryCounts.get(c) ?? 0})</option>)}
                        </FilterSelect>
                        <FilterSelect key={`b-${brand}`} name="brand" defaultValue={brand} aria-label="Brand" className="input rounded-full px-4">
                            <option value="">All brands</option>
                            {brands.map((b) => <option key={b} value={b}>{b} ({brandCounts.get(b) ?? 0})</option>)}
                        </FilterSelect>
                        <FilterSelect key={`s-${sort}`} name="sort" defaultValue={sort} aria-label="Sort by" className="input rounded-full px-4">
                            <option value="name">Name A → Z</option>
                            <option value="brand">Brand A → Z</option>
                        </FilterSelect>
                        <Button type="submit" size="sm">Search</Button>
                    </form>

                    {/* Category buttons (phones use the dropdown above) */}
                    <div className="hidden md:flex flex-wrap gap-2 mb-4">
                        <Link href={linkTo({ category: "" })} scroll={false} className={pill(!category)}>All</Link>
                        {categories.map((c) => (
                            <Link key={c} href={linkTo({ category: c })} scroll={false} className={pill(category === c)}>{c}</Link>
                        ))}
                    </div>

                    <p className="text-sm text-stone-400" role="status">
                        {products.length.toLocaleString("en-US")} product{products.length === 1 ? "" : "s"}
                        {pages > 1 && <> · page {page} of {pages}</>}
                        {filtered && <> · <Link href="/products#products" className="text-gold-dark/80 underline">Clear filters</Link></>}
                    </p>
                </div>
            </section>

            {/* Products grid */}
            <section className="px-4 sm:px-6 pb-24">
                <div className="max-w-6xl mx-auto">
                    {shown.length === 0 ? (
                        <div className="text-center py-20 text-stone-500">
                            <p className="text-xl mb-2">No products found.</p>
                            <p className="text-sm">Try a shorter search, or <Link href="/contact" className="text-gold-dark/70 underline">ask us for it</Link>.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                            {shown.map((product) => (
                                <ProductCard key={product.key} product={product} />
                            ))}
                        </div>
                    )}

                    {pages > 1 && (
                        <nav aria-label="Pages" className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-4 sm:gap-x-2 mt-12">
                            {page > 1 && <ButtonLink href={linkTo({ page: page - 1 })} variant="outline" size="sm" className="order-1">← Previous</ButtonLink>}
                            <div className="order-first sm:order-2 w-full sm:w-auto flex justify-center gap-1.5 sm:px-2">
                                {pageNumbers(page, pages).map((n, i) => n === 0 ? (
                                    <span key={`gap-${i}`} className="w-6 h-10 flex items-center justify-center text-stone-500">…</span>
                                ) : (
                                    <Link
                                        key={n}
                                        href={linkTo({ page: n })}
                                        aria-label={`Page ${n}`}
                                        aria-current={n === page ? "page" : undefined}
                                        className={`min-w-10 h-10 px-2 rounded-full border text-sm flex items-center justify-center transition ${n === page
                                            ? "bg-gold text-black border-gold font-semibold"
                                            : "border-gold/20 text-stone-300 hover:border-gold/40 hover:text-white"}`}
                                    >
                                        {n}
                                    </Link>
                                ))}
                            </div>
                            {page < pages && <ButtonLink href={linkTo({ page: page + 1 })} size="sm" className="order-3">Next →</ButtonLink>}
                        </nav>
                    )}
                </div>
            </section>
        </>
    );
}
