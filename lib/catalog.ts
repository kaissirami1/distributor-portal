// ─────────────────────────────────────────────────────────────────────────────
// The public product catalog (website → Our Products).
// Turns the raw names in our supplier's catalog, like
//   "CORTAS - JAM FIG 879GM (12 × 31 OZ)"
// into something a store can read: brand "Cortas", name "Jam Fig 879 g",
// pack "12 per case · 31 oz each", category "Honey, Jam & Syrup".
//
// Important: the website never says who supplies us. The supplier's name, their
// item numbers and their prices must not leave this file or lib/catalogData.ts.
// ─────────────────────────────────────────────────────────────────────────────

export type CatalogItem = {
    key: string;
    name: string;
    brand: string | null;
    category: string;
    pack: string | null;
    description: string | null;
    origin: string | null;
    image: string | null;
};

// The category filter, in the order it's shown
export const CATALOG_CATEGORIES = [
    "Coffee",
    "Tea",
    "Drinks",
    "Cheese & Dairy",
    "Olive Oil, Oils & Ghee",
    "Olives & Pickles",
    "Rice & Grains",
    "Beans & Lentils",
    "Pasta & Noodles",
    "Spices & Seasonings",
    "Sauces, Tahini & Vinegar",
    "Honey, Jam & Syrup",
    "Dates & Dried Fruit",
    "Nuts & Seeds",
    "Sweets & Cookies",
    "Chips & Snacks",
    "Baking & Dessert Mixes",
    "Bread & Dough",
    "Meat & Fish",
    "Frozen, Vegetables & Soups",
    "Other",
] as const;

// ── Brands ──────────────────────────────────────────────────────────────────

// Not brands a store would know (our supplier's own label, or "bulk"), so no brand is shown
const HIDDEN_BRANDS = new Set(["LIPARI", "LIPARI SPICE", "BULK PACK", "HALAL", "MICHIGAN"]);

// Spelled two ways in the supplier's catalog
const SAME_BRAND: Record<string, string> = {
    "ALAMIR": "AL AMIR",
    "BEST JUICE": "BEST",
    "LIPTON YELLOW": "LIPTON",
    "MAAN": "MAAN DATES",
    "VALLEYS": "VALLEY",
    "GRAPE LEAVES FD": "",
};

// Products listed without a brand; these are the brands on their packaging
const BRAND_FROM_PHOTO: [RegExp, string][] = [
    [/^CREAM ASHTA KESHTA GAIMAR/, "NADEC"],
    [/^YOGURT SMOKED/, "CULTURE FOODS"],
    [/^HALAL CHICKEN BREAST FILLET/, "CRESCENT FOODS"],
    [/^MAAMOUL WALNUT COOKIE/, "SAHTEIN"],
    [/^MIX BASBOUSA W\/ASHTA/, "HOLW EL SHAM"],
    [/^COFFEE (DIBEK SPECIAL|TURKISH PLAIN STICK)/, "MAHMOOD COFFEE"],
];

// ── Categories: the first rule that matches the product's name wins ──────────

const CATEGORY_RULES: [RegExp, (typeof CATALOG_CATEGORIES)[number]][] = [
    // Clear from the first word
    [/^(GHRAYBEH|MAAMOUL|WAFER|SHIPPER|CROISSANT|TURKISH DELIGHT|MALBAN|NOUGAT|BITES|COOKIES|MACAROONS?|HALVA|BREADSTICKS|KERSHALLEH|BISCUITS?|FINGER|STARS|SWEETS BOX|MINI ROSES|SESAME (CRYSTAL|CRUNCH|BARS|PEANUTS|PISTACHIO)|KAAK|CHEWING GUM|ARABIAN ICE CREAM)\b/, "Sweets & Cookies"],
    [/^TEA\b/, "Tea"],
    [/^(COFFEE|CAPPUCCINO|HOT CHOCOLATE)\b/, "Coffee"],
    [/^(SNACK|POPCORN|PUFF|POTATO CHIPS|STOBI)\b/, "Chips & Snacks"],
    [/^(RICE|BULGUR)\b/, "Rice & Grains"],
    [/^PASTA\b/, "Pasta & Noodles"],
    [/^CHICKPEAS SUGAR/, "Nuts & Seeds"],
    [/^(BEANS?|LENTILS?)\b/, "Beans & Lentils"],
    [/^FALAFEL FROZEN/, "Frozen, Vegetables & Soups"],
    [/\b(SPICES?|SEASONING|POPCORN SALT)\b(?!.*DISPLAY)|^(HAWAWSHI|KOFTA|BOILING) MIX/, "Spices & Seasonings"],
    [/^(KISHK)\b/, "Cheese & Dairy"],
    [/^(SAMOSA|KUNAFA)\b/, "Bread & Dough"],
    [/^(MAKANEK|FISH HERRING|HALAL (COOKED GYROS|RABBIT))/, "Meat & Fish"],
    [/^(SHATTA|PASTE PEPPER|VINEGAR|LEMON JUICE)/, "Sauces, Tahini & Vinegar"],
    [/^(PEPPERS HOT|BANANA PEPPER)/, "Olives & Pickles"],
    [/^SUGAR CUBES/, "Baking & Dessert Mixes"],
    [/^(COLLAGEN|.*DISPLAY)\b/, "Other"],
    // Anywhere in the name
    [/\b(NUGGETS?|MORTADELLA|LUNCHEON|SAUSAGES?|SALAMI|BAS?TERMA|BASTIRMA|SOUJOK|SARDINES?|TUNA|FISAEK|CORNED|HAWAWSHI|LAHMAJUN|QUAILS?|KAFTA FROZEN)\b|^(HALAL )?(CHICKEN|TURKEY|BEEF|LAMB|KOFTA|SALTED FISH)\b(?!.*(SPICE|SEASON|STICK|JERKY|MARINADE))/, "Meat & Fish"],
    [/\b(BEEF STICKS?|JERKY|MEAT STICKS?)\b/, "Chips & Snacks"],
    [/\b(MARINADE|DRESSING|SAUCE|HARISSA|TAHINI|DIP|KETCHUP|MAYO\w*|AMBA 280G|TOMATO PASTE|PEPPER PASTE|HOT SAUCE|BECHAMEL)\b(?!.*\b(FAVA|HALVA|CAN 453)\b)/, "Sauces, Tahini & Vinegar"],
    [/\bHALVA\b/, "Sweets & Cookies"],
    [/\b(FILLO|KATAIFI|ROUKAK|MARKOUK|PITA|ROTI|SAMOSA PASTRY|SPRING ROLL|BAGEL|LAVASH|KUNAFA DOUGH)\b|^BREAD\b/, "Bread & Dough"],
    [/\bBREADSTICKS?|KERSHALLEH|KAAK\b/, "Sweets & Cookies"],
    [/\b(GELATIN|CUSTARD|MOHALABIA|MOGHLY|MEGHLI|SAHLAB|LUKMET|CREME? CARAMEL|CREAM CARAMEL|TOPPING CREAM|BAKING|YEAST|VANILLA|COCOA POWDER|STARCH|MISKY|MASTIC|COCONUT SHREDDED|MIX BASBOUSA|KUNAFA MIX|FALAFEL MIX|CREAM OF RICE|FLOUR|SEMOLINA|FARINA|CITRIC|MAHLAB)\b/, "Baking & Dessert Mixes"],
    [/^(WATER (ROSE|MINT|ORANGE)|.*\bROSE JURY)\b/, "Honey, Jam & Syrup"],
    [/\b(LABNEH?|YOGURT|LASSI|CHEESE|HALLOUMI|FETA|BUTTER (UN)?SALTED|MILK|ASHTA|CREAM|GAIMAR|RENNET|JAMEED)\b(?!.*\b(PUFF|COOKIE|WAFER|CROISSANT|BISCUIT)\b)(?<!PUFF CHEESE.*)/, "Cheese & Dairy"],
    [/\bDRINK COFFEE\b/, "Drinks"],
    [/\b(COFFEE|CAPPUCCINO|ESPRESSO|NESCAFE|LATTE)\b/, "Coffee"],
    [/\b(TEA|TISANE|CHAMOMILE|HIBISCUS|YERBA|MATE)\b(?!.*BISCUIT)(?<!BISCUIT TEA.*)/, "Tea"],
    [/\b(DRINK|BEER|SODA|JUICE|SMOOTHIE|NECTAR|COLA|WATER|MALT)\b(?!.*LEMON JUICE)/, "Drinks"],
    [/\b(HONEY|JAM|MOLASSES|SYRUP|SPREAD|MARMALADE|PRESERVE)\b/, "Honey, Jam & Syrup"],
    [/\b(GHEE|OLIVE OIL|OIL)\b(?!.*\b(BEANS|FAVA|EGGPLANT|LEAVES)\b)/, "Olive Oil, Oils & Ghee"],
    [/\b(PICK[EL]+D|PICKLES?|OLIVES?|CAPERS|GRAPE LEAVES|JALAPENO|LEMONS|TURNIP|PEPPERONCINI)\b/, "Olives & Pickles"],
    [/\b(DATES?|FIGS?|APRICOT|RAISINS?|AMARE?I?DINE|PRUNES?)\b(?!.*(COOKIE|MAAMOUL))(?<!(MAAMOUL|COOKIES?|BISCUITS?|PASTRIES|KAAK|BISCOTTO).*)/, "Dates & Dried Fruit"],
    [/\b(MAAMOUL|COOKIES?|WAFERS?|BAKLAVA|MALBAN|NOUGAT|TURKISH DELIGHT|HALQOUM|BISCUITS?|BISCOTTO|CROISSANT|GHRAYBEH|BARAZE[KQ]|MACAROONS?|PASTRIES|QATAYEF|CHOCOLATE|CANDY|CRUNCH|SESAME BARS|CRISPY TREATS|KUNAFA|STARS|BITES|FINGER|SHIPPER|CAKE (?!SPICE)|PETIT)\b/, "Sweets & Cookies"],
    [/\b(NUTS?|ALMONDS?|WALNUTS?|PISTACHIOS?|CASHEWS?|PEANUTS?|SUNFLOWER|PUMPKIN|MELON|HAZELNUTS?|PINE NUTS|CHICKPEAS (WHITE|YELLOW|ROASTED|RST|SALTED).*(SALT|RST|ROAST|SUGAR))\b/, "Nuts & Seeds"],
    [/\b(CHIPS|PUFF|POPCORN|SNACK|CRACKERS|PRETZELS?|POTATO)\b/, "Chips & Snacks"],
    [/\b(PASTA|VERMICELLI|MAFTOUL|MOUGHRABIEH|COUSCOUS|ORZO|SPAGHETTI|MACARONI|NOODLES?)\b(?!.*SOUP)(?<!SOUP.*)/, "Pasta & Noodles"],
    [/\b(BULGUR|FREEKEH|RICE|WHEAT|JEREESH|BARLEY|BRAN|QUINOA|OATS?)\b/, "Rice & Grains"],
    [/\b(FROZEN|OKRA|MOLOKHIA|MOLOKHEYA|MULUKHIYAH|SPINACH|ARTICHOKES?|EGGPLANT|ZUCCHINI|CABBAGE|STUFFED|SOUP|STEW|TABOOLEH|COLLAGEN|TOMATO|TOMATOES|MUSHROOMS?)\b/, "Frozen, Vegetables & Soups"],
    [/\b(BEANS?|CHICKPEAS?|LENTILS?|PEAS|FAVA|FOUL|LUPINI|HUMMUS|FALAFEL)\b/, "Beans & Lentils"],
    [/\b(SPICES?|SEASONING|ZAATAR|SUMAC|CUMIN|CINNAMON|CARDAMO[MN]|PEPPERS?|SALT|POWDER|GROUND|LEAVES|CURRY|PAPRIKA|TURMERIC|SAFFRON|BOUILLON|SHAWARMA|KABSEH|BIRYANI|TAWOOK|MINT|OREGANO|ANISE|SESAME|SEEDS?|GINGER|GARLIC|ONION|SAGE|THYME|LEMON|LIME|CLOVES|CORIANDER|CARAWAY|ALLSPICE|NUTMEG|FENUGREEK|MARJORAM|BASIL|ROSEMARY|FENNEL|SEVEN|KAFTA|KEBBEH|MAKANEK|FAJITA|OUZI|ROSTO|SAFFLOWER)\b/, "Spices & Seasonings"],
];

// Cleaner word for the abbreviations in the supplier's catalog
const WORDS: Record<string, string> = {
    EVOO: "Extra Virgin", WTE: "White", GLS: "Glass", BTL: "Bottle", REG: "Regular", PTD: "Pitted", RTH: "Ready to Heat",
    TPK: "Carton", VAC: "Vacuum", PAC: "Pack", PCK: "Pack", RST: "Roasted", "RST.": "Roasted", ASST: "Assorted", PIST: "Pistachio",
    EXT: "Extra", CHOC: "Chocolate", DBL: "Double", RND: "Round", SQR: "Square", RECT: "Rectangular", HAL: "Halal", VEG: "Vegetables",
    VEGE: "Vegetable", PICKELD: "Pickled", LABNE: "Labneh", CALIF: "California", VERMICELI: "Vermicelli", SQUEEZ: "Squeeze", CARDAMON: "Cardamom",
    TB: "Tea Bags", TBAG: "Tea Bags", "T-BAG": "Tea Bags", "T-BAGS": "Tea Bags", POME: "Pomegranate", LG: "Large", SM: "Small", JR: "Jar", STL: "Style",
    G: "g", XL: "XL", XXL: "XXL", BBQ: "BBQ", "7UP": "7UP", PET: "PET", AND: "and", OF: "of", IN: "in", WITH: "with", FOR: "for", FROM: "from", ON: "on", NO: "No", DE: "de", MDB: "",  LBDL: "", LBLD: "", ND: "",
    // Misspelled in the supplier's catalog
    MEDITERANNEAN: "Mediterranean", PISATCHIO: "Pistachio", CAANDY: "Candy", CUCUMBERES: "Cucumbers", LEBANEESE: "Lebanese", ASSORT: "Assorted", MAMOUTH: "Mammoth",
    NONPARIEL: "Nonpareil", SQARE: "Square", CANNELINNI: "Cannellini", "STRAWB.": "Strawberry", HAWAI: "Hawaii", GRAY: "Grey", VAN: "Vanilla", STUFF: "Stuffed", "UNSALT.": "Unsalted",
};

const UNITS: Record<string, string> = { GR: "g", GM: "g", G: "g", GRAM: "g", GRAMS: "g", KG: "kg", ML: "ml", L: "L", LT: "L", LB: "lb", LBS: "lb", "#": "lb", OZ: "oz", Z: "oz", O: "oz", CT: "ct", "CT.": "ct", PC: "pc", PCS: "pc", "PC.": "pc", PK: "pk", GAL: "gal", "GAL.": "gal" };

function niceWord(word: string): string {
    const known = WORDS[word];
    if (known !== undefined) return known;
    const size = word.match(/^(\d*[.,]?\d+)(GRAMS?|GR|GM|G|KG|ML|LT|L|LBS?|#|OZ|Z|CT\.?|PCS?\.?|PK|GAL\.?)$/);
    if (size) return `${size[1]} ${UNITS[size[2]]}`;
    if (/^(EL|AL)-?$/.test(word)) return word[0] + word.slice(1).toLowerCase();
    // Capital first letter, also after a hyphen, slash or bracket: "SALT-FREE" → "Salt-Free"
    return word.toLowerCase().replace(/(^|[-/(&])([a-z])/g, (_, before, letter) => before + letter.toUpperCase());
}

const tidy = (text: string) =>
    text
        .replace(/\bW\/\s*/g, "WITH ")
        .replace(/\bW (?=[A-Z])/g, "WITH ")
        .replace(/(\w)&(?=\w)/g, "$1 & ")
        .replace(/\s+/g, " ")
        .trim()
        .split(" ")
        // "REG/PLAIN" → "Regular/Plain", "PTD/CUP" → "Pitted/Cup"
        .map((word) => (/^[A-Z.]+\/[A-Z.]+$/.test(word) ? word.split("/").map(niceWord).join("/") : niceWord(word)))
        .filter(Boolean)
        .join(" ");

function niceName(raw: string): string {
    const text = raw
        .toUpperCase()
        .replace(/\bNON ALCOHOLIC BEER\b/, "NON-ALCOHOLIC MALT DRINK")
        .replace(/\bBEER NO ALCOHOL\b/, "NON-ALCOHOLIC MALT DRINK")
        .replace(/^DRINK (?=\S)/, "")
        .replace(/^WATER (MINT|ORANGE BLOSSOM|ROSE) WATER/, "$1 WATER")
        .replace(/\bOLIVE OIL EVOO\b/, "EXTRA VIRGIN OLIVE OIL")
        .replace(/\bR\/NO SALT\b/, "ROASTED, NO SALT")
        .replace(/\bR\/S\b/, "ROASTED & SALTED")
        .replace(/\bRTH\b/, "READY TO HEAT")
        .replace(/\s+(EL KO[AU]|OO16|ROO1\/4)$/, "")
        .replace("12X12/40GR BOX (480GM)MDBB", "480GM BOX")
        .replace(/(\d)FLAV\b/, "$1 FLAVORS")
        .replace(/(\d+\/\d+)\s*GRAMS?\b/, "$1 g")
        // "CHILI75GRAM" → "CHILI 75GRAM", "(SHEETS)1GR" → "(SHEETS) 1GR"
        .replace(/([A-Z]{3,})(\d+\s*GRAMS?)\b/, "$1 $2")
        .replace(/([A-Z])\(/g, "$1 (")
        .replace(/\)(?=[A-Z\d])/g, ") ")
        // The pack is shown on its own line: drop the copy some names carry, e.g. " - 6/8.45Z", " - 4 X 21/6OZ", " - 12/1.8O"
        .replace(/\s+[-=]\s*\d+\s*[X*]\s*[\d./]+\s*(LB|OZ|Z|O|GRAM|GR|GM|G)?\.?$/, "")
        .replace(/\s+\d+\*[\d./]+\s*OZ$/, "")
        .replace(/\s+-\s*\d+\/[\d.]+\s*(OZ|Z|O)?\.?$/, "")
        .replace(/\s+-\s*1 (PT|PINT)$/, "")
        // "OIL-200 GRAM", "CANS- 400 GRAM" → a space before the size
        .replace(/-\s*(\d[\d.]*)\s*(GRAMS?|GR|GM|G|KG|ML)\b/g, " $1$2")
        // "100 GR" → "100GR", so it's read as one size
        .replace(/(\d)\s+(GRAMS?|GR|GM|G|KG|ML|LT|L|LBS?|OZ|CT|PCS?|GAL)(?=[\s.)]|$)/g, "$1$2")
        .replace(/(\d)OOGR\b/, "$100GR")
        .replace(/\s*\*\s*$/, "")
        .replace(/\(\s*ND\s*\)/, "");
    return tidy(text).replace(/\s+([,)])/g, "$1").replace(/\s+-\s*$/, "").trim();
}

// "12 × 31 OZ" → "12 per case · 31 oz each"
function nicePack(pack: string): string | null {
    const m = pack.match(/^(\d+)\s*×\s*(.*)$/);
    if (!m) return null;
    const count = Number(m[1]);
    const size = m[2].trim().toUpperCase();
    const unit = size.match(/(LB|OZ|Z|O|#|CT|PC|GAL|KG|G|L|ML)$/)?.[1];
    let amount = unit ? size.slice(0, -unit.length).trim() : size;
    const unitText = unit ? UNITS[unit] : "oz";
    if (!amount || amount.includes('"')) return `${count} per case`;
    amount = amount.replace(/(^|\/)\./g, "$10."); // ".7" → "0.7"
    // "24/0.7" is 24 pieces of 0.7 oz inside each pack
    if (/^\d+\/[\d.]+$/.test(amount)) {
        const [pieces, each] = amount.split("/");
        return `${count} per case · ${pieces} × ${each} ${unitText} each`;
    }
    return count === 1 ? `${amount} ${unitText} per case` : `${count} per case · ${amount} ${unitText} each`;
}

// ── Reading one catalog name ────────────────────────────────────────────────

export function categorize(name: string): string {
    const text = name.toUpperCase();
    return CATEGORY_RULES.find(([rule]) => rule.test(text))?.[1] ?? "Other";
}

export function readCatalogName(raw: string) {
    const packMatch = raw.match(/\s*\(([^()]*×[^()]*)\)\s*$/);
    const withoutPack = packMatch ? raw.slice(0, packMatch.index) : raw;
    const split = withoutPack.match(/^(.{2,30}?)\s+-\s*(\S.*)$/);
    let brand = split ? split[1].toUpperCase().trim() : null;
    const product = (split ? split[2] : withoutPack).toUpperCase().trim();

    brand ??= BRAND_FROM_PHOTO.find(([rule]) => rule.test(product))?.[1] ?? null;
    if (brand && SAME_BRAND[brand] !== undefined) brand = SAME_BRAND[brand] || null;
    if (brand && HIDDEN_BRANDS.has(brand)) brand = null;

    return {
        name: niceName(product),
        brand: brand ? tidy(brand) : null,
        category: categorize(product),
        pack: packMatch ? nicePack(packMatch[1]) : null,
    };
}

// ── Search ──────────────────────────────────────────────────────────────────

// Different spellings of the same food: searching one finds the others
const SPELLINGS = [
    ["hummus", "hommos", "hommus", "houmous"],
    ["zaatar", "zatar", "thyme"],
    ["labneh", "labne", "lebni", "labni"],
    ["fava", "foul", "ful"],
    ["tahini", "tahina", "tahineh"],
    ["bulgur", "burghul", "bulghur"],
    ["halva", "halawa", "halwa", "halaweh"],
    ["kunafa", "knafeh", "kunafeh", "knafe", "kataifi"],
    ["maamoul", "mamoul"],
    ["molokhia", "mulukhiyah", "molokhiya", "mloukhieh"],
    ["pistachio", "pist"],
    ["evoo", "extra virgin"],
    ["fillo", "phyllo", "filo"],
    ["yerba", "mate"],
    ["halloumi", "haloumi"],
    ["baklava", "baklawa"],
];

const plain = (text: string) =>
    text.toLowerCase().normalize("NFD").replace(/[̀-ͯ'’`]/g, "").replace(/[^a-z0-9.]+/g, " ").trim();

// Every word typed has to be somewhere in the product: name, brand, pack or description.
// If nothing matches, the category counts too, so "snacks" finds everything in Chips & Snacks
// (but "tahini" doesn't bring up every sauce).
export function searchCatalog<T extends CatalogItem>(items: T[], query: string): T[] {
    const words = plain(query).split(" ").filter(Boolean).slice(0, 10);
    if (words.length === 0) return items;
    const wanted = words.map((word) => {
        const single = word.length > 3 ? word.replace(/s$/, "") : word;
        return SPELLINGS.find((group) => group.includes(word) || group.includes(single)) ?? [single];
    });
    const matches = (item: T, withCategory: boolean) => {
        const category = withCategory || item.category === "Drinks" ? item.category : null;
        const text = ` ${plain([item.name, item.brand, item.pack, item.description, item.origin, category].filter(Boolean).join(" "))}`;
        // Short words must match the start of a word, so "tea" doesn't find "steak"
        return wanted.every((options) => options.some((option) => text.includes(option.length <= 4 ? ` ${option}` : option)));
    };
    const found = items.filter((item) => matches(item, false));
    return found.length > 0 ? found : items.filter((item) => matches(item, true));
}
