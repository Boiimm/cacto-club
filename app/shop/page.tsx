"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { matchesMaterialFilter, matchesTypeFilter } from "@/lib/categoryFilter";

const TYPE_FILTERS = [
  { label: "All", value: "all" },
  { label: "Mugs", value: "mugs" },
  { label: "Mini Mugs", value: "mini mugs" },
  { label: "Hand Chain", value: "hand chain" },
  { label: "Bracelets", value: "bracelets" },
  { label: "Bangles", value: "bangles" },
  { label: "Earrings", value: "earrings" },
  { label: "Rings", value: "rings" },
  { label: "Necklaces", value: "necklaces" },
];

const MATERIAL_FILTERS = [
  { label: "All", value: "all" },
  { label: "Ceramic", value: "ceramic" },
  { label: "Gold-plated", value: "gold-plated" },
];

function ShopContent() {
  const searchParams = useSearchParams();
  const { products, loadingProducts, addToCart } = useStore();

  const initialCategory =
    searchParams.get("category") || searchParams.get("type") || "all";

  const [selectedType, setSelectedType] = useState(initialCategory.toLowerCase());
  const [selectedMaterial, setSelectedMaterial] = useState("all");

  useEffect(() => {
    const param = searchParams.get("category") || searchParams.get("type");
    if (param) {
      setSelectedType(param.trim().toLowerCase());
    }
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    return products.filter(
      (p) =>
        matchesTypeFilter(p, selectedType) &&
        matchesMaterialFilter(p, selectedMaterial)
    );
  }, [products, selectedType, selectedMaterial]);

  return (
    <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl md:text-3xl font-serif-title text-[#1E2522]">Shop</h1>
        <span className="text-xs text-[#6E6A63]">{filteredProducts.length} products</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6 items-start">
        <aside className="bg-[#FAF8F5] rounded-xl border border-[#E2DDD5] p-4 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-[#1E2522] mb-2">Category</h2>
            <div className="space-y-1.5 text-xs text-[#2B2B2B]">
              {TYPE_FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setSelectedType(item.value)}
                  className={`block w-full text-left px-2.5 py-1.5 rounded transition ${
                    selectedType === item.value
                      ? "bg-[#1E2522] text-white"
                      : "hover:bg-[#EFECE6]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#1E2522] mb-2">Material</h2>
            <div className="space-y-1.5 text-xs text-[#2B2B2B]">
              {MATERIAL_FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setSelectedMaterial(item.value)}
                  className={`block w-full text-left px-2.5 py-1.5 rounded transition ${
                    selectedMaterial === item.value
                      ? "bg-[#1E2522] text-white"
                      : "hover:bg-[#EFECE6]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <div>
          {loadingProducts && products.length === 0 ? (
            <div className="bg-[#FAF8F5] rounded-xl p-8 border border-[#E2DDD5] text-center text-xs text-[#6E6A63]">
              Loading...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-[#FAF8F5] rounded-xl p-8 border border-[#E2DDD5] text-center text-xs text-[#6E6A63]">
              No products in this category.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="bg-white rounded-xl border border-[#E2DDD5] p-3 flex flex-col justify-between gap-3"
                >
                  <Link href={`/product/${product.id}`} className="block space-y-2">
                    <div className="aspect-square rounded-lg overflow-hidden bg-[#FAF8F5]">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h2 className="text-sm font-medium text-[#1E2522]">{product.name}</h2>
                      <p className="text-xs text-[#6E6A63]">
                        {product.category || product.subType}
                      </p>
                    </div>
                  </Link>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-semibold text-[#1E2522]">
                      {Number(product.price).toFixed(2)} EGP
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className="bg-[#1E2522] text-white text-xs px-3 py-1.5 rounded hover:bg-black transition"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 py-10 text-center text-xs text-[#6E6A63]">
          Loading...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}