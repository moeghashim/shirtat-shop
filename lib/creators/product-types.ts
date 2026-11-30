import { priceForType } from "@/lib/catalog/pricing";

/**
 * Product types creators can choose for a design. One config drives the upload form (EN/AR),
 * the Shopify draft (productType, standard category, variants) and the matching collection.
 * basePrice is the USD retail price from lib/catalog/pricing.ts (cost × 3, or a fixed price).
 */
export interface ProductTypeConfig {
  basePrice: string;
  category: string;
  collectionHandle: string;
  colors: { ar: string; en: string }[];
  id: string;
  labelAr: string;
  labelEn: string;
  /** Placed by hand with Tapstitch. Owner publish does not create a Printify product. */
  manual?: boolean;
  noteAr?: string;
  noteEn?: string;
  productType: string;
  sizes: string[];
}

const APPAREL_SIZES = ["S", "M", "L", "XL", "2XL"];
/** Colour names match Printify variant colours (lib/catalog/printify-catalog.json). */
const C = {
  black: { ar: "أسود", en: "Black" },
  white: { ar: "أبيض", en: "White" },
  navy: { ar: "كحلي", en: "Navy" },
  maroon: { ar: "عنابي", en: "Maroon" },
};
const TEE_COLORS = [
  C.black,
  C.white,
  C.navy,
  C.maroon,
  { ar: "طبيعي", en: "Natural" },
  { ar: "كريمي", en: "Soft Cream" },
  { ar: "رملي", en: "Sand Dune" },
  { ar: "رمادي مُبرقش", en: "Athletic Heather" },
  { ar: "زيتي", en: "Olive" },
];
const FLEECE_COLORS = [
  C.black,
  C.white,
  C.navy,
  C.maroon,
  { ar: "بني داكن", en: "Dark Chocolate" },
  { ar: "رملي", en: "Sand" },
  { ar: "رمادي", en: "Sport Grey" },
];

export const PRODUCT_TYPES: ProductTypeConfig[] = [
  {
    basePrice: priceForType("t-shirt")!,
    category: "gid://shopify/TaxonomyCategory/aa-1-13-8",
    collectionHandle: "t-shirts",
    colors: TEE_COLORS,
    id: "t-shirt",
    labelAr: "تيشيرت",
    labelEn: "T-shirt",
    productType: "T-Shirt",
    sizes: APPAREL_SIZES,
  },
  {
    basePrice: priceForType("hoodie")!,
    category: "gid://shopify/TaxonomyCategory/aa-1-13-13",
    collectionHandle: "hoodies",
    colors: FLEECE_COLORS,
    id: "hoodie",
    labelAr: "هودي",
    labelEn: "Hoodie",
    productType: "Hoodie",
    sizes: APPAREL_SIZES,
  },
  {
    basePrice: priceForType("sweatshirt")!,
    category: "gid://shopify/TaxonomyCategory/aa-1-13-14",
    collectionHandle: "sweatshirts",
    colors: FLEECE_COLORS,
    id: "sweatshirt",
    labelAr: "سويتشيرت",
    labelEn: "Sweatshirt",
    productType: "Sweatshirt",
    sizes: APPAREL_SIZES,
  },
  {
    basePrice: priceForType("tote-bag")!,
    category: "gid://shopify/TaxonomyCategory/lb-13",
    collectionHandle: "tote-bags",
    colors: [
      { ar: "أسود", en: "Black" },
      { ar: "كريمي", en: "Cream" },
    ],
    id: "tote-bag",
    labelAr: "حقيبة قماشية",
    labelEn: "Tote bag",
    productType: "Tote Bag",
    sizes: ["One size"],
  },
  {
    basePrice: priceForType("print")!,
    category: "gid://shopify/TaxonomyCategory/hg-3-4-2-1",
    collectionHandle: "posters-prints",
    colors: [{ ar: "ورق أبيض", en: "White paper" }],
    id: "print",
    labelAr: "لوحة مطبوعة",
    labelEn: "Print",
    productType: "Poster",
    sizes: ['12" x 18"', '18" x 24"'],
  },
  {
    basePrice: priceForType("mug")!,
    category: "gid://shopify/TaxonomyCategory/hg-11-10-5-5",
    collectionHandle: "mugs",
    colors: [C.white],
    id: "mug",
    labelAr: "كوب",
    labelEn: "Mug",
    productType: "Mug",
    sizes: ["11oz", "15oz"],
  },
  {
    basePrice: priceForType("cap")!,
    category: "gid://shopify/TaxonomyCategory/aa-2-17-1",
    collectionHandle: "caps-beanies",
    colors: [C.black, C.navy, { ar: "حجري", en: "Stone" }],
    id: "cap",
    labelAr: "قبعة",
    labelEn: "Cap",
    productType: "Cap",
    sizes: ["One size"],
  },
  {
    basePrice: priceForType("beanie")!,
    category: "gid://shopify/TaxonomyCategory/aa-2-17-2",
    collectionHandle: "caps-beanies",
    colors: [C.black, C.navy, C.white],
    id: "beanie",
    labelAr: "طاقية",
    labelEn: "Beanie",
    productType: "Beanie",
    sizes: ["One size"],
  },
  {
    basePrice: priceForType("kids-t-shirt")!,
    category: "gid://shopify/TaxonomyCategory/aa-1-25-9-7",
    collectionHandle: "kids",
    colors: [C.black, C.maroon, C.navy],
    id: "kids-t-shirt",
    labelAr: "تيشيرت أطفال",
    labelEn: "Kids T-Shirt",
    productType: "Kids T-Shirt",
    sizes: ["S", "M", "L", "XL"],
  },
  {
    basePrice: priceForType("baby-bodysuit")!,
    category: "gid://shopify/TaxonomyCategory/aa-1-25-9-2",
    collectionHandle: "baby",
    colors: [C.black, C.navy],
    id: "baby-bodysuit",
    labelAr: "بدلة رضيع",
    labelEn: "Baby Bodysuit",
    productType: "Baby Bodysuit",
    sizes: ["NB (0-3M)", "6M", "12M", "18M", "24M"],
  },
  {
    basePrice: priceForType("sticker")!,
    category: "gid://shopify/TaxonomyCategory/ae-2-1-2-8-4",
    collectionHandle: "stickers",
    colors: [C.white],
    id: "sticker",
    labelAr: "ملصق",
    labelEn: "Sticker",
    productType: "Sticker",
    sizes: ['2" × 2"', '3" × 3"', '4" × 4"', '6" × 6"'],
  },
  {
    basePrice: priceForType("jacket")!,
    category: "gid://shopify/TaxonomyCategory/aa-1-10-2-12",
    collectionHandle: "jackets",
    colors: [
      { ar: "مشمشي", en: "Apricot" },
      { ar: "أزرق سماوي", en: "Sky Blue" },
    ],
    id: "jacket",
    labelAr: "جاكيت",
    labelEn: "Jacket",
    manual: true,
    noteAr: "الجواكيت تُصنع لدى Tapstitch وتُجهَّز يدويًا. النشر لا ينشئ منتجًا في Printify.",
    noteEn:
      "Jackets are made by Tapstitch and placed by hand. Publishing does not create a Printify product.",
    productType: "Jacket",
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
  },
];

export function getProductType(id: string): ProductTypeConfig | undefined {
  return PRODUCT_TYPES.find((t) => t.id === id);
}

export function supplierTag(type: ProductTypeConfig): "supplier:printify" | "supplier:tapstitch" {
  return type.manual ? "supplier:tapstitch" : "supplier:printify";
}
