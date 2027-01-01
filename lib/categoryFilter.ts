export interface FilterableProduct {
  category?: string;
  subType?: string;
  material?: string;
}

const CATEGORY_ALIASES: Record<string, string[]> = {
  all: [],
  mugs: ["mug", "mugs", "pottery", "ceramic mugs"],
  "mini mugs": ["mini mug", "mini mugs", "mini-mug", "espresso cup", "espresso cups"],
  "hand chain": ["hand chain", "hand chains", "handchain"],
  bracelets: ["bracelet", "bracelets"],
  bangles: ["bangle", "bangles"],
  earrings: ["earring", "earrings"],
  rings: ["ring", "rings"],
  necklaces: ["necklace", "necklaces"],
};

function normalizeValue(value?: string): string {
  return (value || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

export function matchesTypeFilter(
  product: FilterableProduct,
  selectedType: string
): boolean {
  const normalizedFilter = normalizeValue(selectedType);
  if (!normalizedFilter || normalizedFilter === "all") return true;

  const aliases = CATEGORY_ALIASES[normalizedFilter] ?? [normalizedFilter];
  const category = normalizeValue(product.category);
  const subType = normalizeValue(product.subType);

  // لو category متسجل، لازم يطابق الفلتر؛ ولو فاضي نرجع لـ subType فقط
  if (category) {
    return aliases.includes(category);
  }
  return aliases.includes(subType);
}

export function matchesMaterialFilter(
  product: FilterableProduct,
  selectedMaterial: string
): boolean {
  const normalizedMaterial = normalizeValue(selectedMaterial);
  if (!normalizedMaterial || normalizedMaterial === "all") return true;

  return normalizeValue(product.material) === normalizedMaterial;
}