"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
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

export default function HomePage() {
  const { products, loadingProducts, addToCart } = useStore();
  const [filterType, setFilterType] = useState("all");
  const [materialFilter, setMaterialFilter] = useState("all");

  const filteredProducts = useMemo(() => {
    return products.filter(
      (p) => matchesTypeFilter(p, filterType) && matchesMaterialFilter(p, materialFilter)
    );
  }, [products, filterType, materialFilter]);

  const featuredProducts = useMemo(() => products.slice(0, 4), [products]);

  return (
    <main className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-10">
      <section className="relative rounded-xl overflow-hidden bg-[#D9CFC3] min-h-[340px] md:min-h-[410px] flex items-center px-7 md:px-14 py-10 shadow-sm">
        <img
          src="/hero.webp"
          alt="Cacto Club Handmade Pottery and Jewellery"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#EFECE6]/95 via-[#EFECE6]/75 to-transparent" />
        <div className="relative z-10 max-w-md space-y-5">
          <h1 className="text-3xl md:text-4xl font-serif-title leading-tight text-[#1E2522]">
            Cacto Club: Handmade Pottery &amp; Unique Jewellery. Elevate Your Everyday.
          </h1>
          <Link
            href="/shop"
            className="inline-block bg-[#1E2522] text-white text-xs md:text-sm px-6 py-2.5 rounded hover:bg-black transition"
          >
            Shop Now
          </Link>
        </div>
      </section>

      <section>
        {loadingProducts && featuredProducts.length === 0 ? (
          <div className="bg-[#FAF8F5] rounded-xl p-8 border border-[#E2DDD5] text-center text-xs text-[#6E6A63]">
            Loading...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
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
                    <p className="text-xs text-[#6E6A63]">{product.category || product.subType}</p>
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
      </section>

      <section className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6 items-start">
        <aside className="bg-[#FAF8F5] rounded-xl border border-[#E2DDD5] p-4 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-[#1E2522] mb-2">Type</h2>
            <div className="space-y-1.5 text-xs text-[#2B2B2B]">
              {TYPE_FILTERS.map((item) => (
                <label key={item.value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="home-type"
                    checked={filterType === item.value}
                    onChange={() => setFilterType(item.value)}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#1E2522] mb-2">Material</h2>
            <div className="space-y-1.5 text-xs text-[#2B2B2B]">
              {MATERIAL_FILTERS.map((item) => (
                <label key={item.value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="home-material"
                    checked={materialFilter === item.value}
                    onChange={() => setMaterialFilter(item.value)}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif-title text-[#1E2522]">Collection</h2>
            <span className="text-xs text-[#6E6A63]">{filteredProducts.length} items</span>
          </div>

          {loadingProducts && products.length === 0 ? (
            <div className="bg-[#FAF8F5] rounded-xl p-8 border border-[#E2DDD5] text-center text-xs text-[#6E6A63]">
              Loading...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-[#FAF8F5] rounded-xl p-8 border border-[#E2DDD5] text-center text-xs text-[#6E6A63]">
              No matching products.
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
                      <h3 className="text-sm font-medium text-[#1E2522]">{product.name}</h3>
                      <p className="text-xs text-[#6E6A63]">{product.category || product.subType}</p>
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
      </section>
    </main>
  );
}