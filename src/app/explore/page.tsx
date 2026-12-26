"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import ProductCard, {
  type ProductItem,
} from "@/components/products/ProductCard";
import { getAllProducts } from "@/lib/products";

const PAGE_SIZE = 6;

function ExploreContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [allProducts, setAllProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(
    searchParams.get("category") || "All",
  );
  const [minRating, setMinRating] = useState(
    Number(searchParams.get("rating") || 0),
  );
  const [maxPrice, setMaxPrice] = useState(
    Number(searchParams.get("maxPrice") || 200),
  );
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(
    Math.max(1, Number(searchParams.get("page") || 1)),
  );

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        setLoading(true);
        const products = await getAllProducts();

        if (active) {
          setAllProducts(products);
        }
      } catch (error) {
        console.error("Failed to load products:", error);

        if (active) {
          setAllProducts([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(new Set(allProducts.map((p) => p.category))).sort(),
    ],
    [allProducts],
  );

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = allProducts.filter((product) => {
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.sellerName.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);

      const matchesCategory =
        category === "All" || product.category === category;

      const matchesRating = product.rating >= minRating;

      const matchesPrice =
        maxPrice === 200 ||
        (product.discountPrice ?? product.price) <= maxPrice;

      return matchesSearch && matchesCategory && matchesRating && matchesPrice;
    });

    if (sort === "price-asc") {
      filtered.sort(
        (a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price),
      );
    } else if (sort === "price-desc") {
      filtered.sort(
        (a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price),
      );
    } else if (sort === "rating") {
      filtered.sort((a, b) => b.rating - a.rating);
    }

    return filtered;
  }, [allProducts, search, category, minRating, maxPrice, sort]);

  const totalCount = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const currentProducts = filteredProducts.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  useEffect(() => {
    const params = new URLSearchParams();

    if (search.trim()) params.set("search", search.trim());
    if (category !== "All") params.set("category", category);
    if (minRating > 0) params.set("rating", String(minRating));
    if (maxPrice < 200) params.set("maxPrice", String(maxPrice));
    if (sort !== "newest") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));

    const queryString = params.toString();

    router.replace(queryString ? `/explore?${queryString}` : "/explore", {
      scroll: false,
    });
  }, [search, category, minRating, maxPrice, sort, page, router]);

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setMinRating(0);
    setMaxPrice(200);
    setSort("newest");
    setPage(1);
  };

  return (
    <main className="bg-[#F7F5F0] min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#1D4ED8]">
              Marketplace Catalog
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111318] mt-1">
              Explore Products
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#5A6070]">
              {loading
                ? "Loading..."
                : `${totalCount} matching asset${totalCount === 1 ? "" : "s"}`}
            </span>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E3DFD7] text-xs font-semibold text-[#111318] hover:border-[#111318] transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E3DFD7] rounded-2xl p-4 sm:p-5 mb-8 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-[#5A6070] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search products, creators, categories..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318] focus:bg-white transition"
              />
            </div>

            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
              className="md:col-span-2 px-3 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318]"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Categories" : item}
                </option>
              ))}
            </select>

            <select
              value={minRating}
              onChange={(e) => {
                setMinRating(Number(e.target.value));
                setPage(1);
              }}
              aria-label="Filter by rating"
              className="md:col-span-2 px-3 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318]"
            >
              <option value={0}>All Ratings</option>
              <option value={4}>4.0★ &amp; up</option>
              <option value={4.5}>4.5★ &amp; up</option>
              <option value={4.8}>4.8★ &amp; up</option>
            </select>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort products"
              className="md:col-span-3 px-3 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318]"
            >
              <option value="newest">Recently Added</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-[#E3DFD7]">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#5A6070]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#1D4ED8]" />
              Max Price:{" "}
              <span className="text-[#111318]">
                {maxPrice === 200 ? "Any" : `$${maxPrice}`}
              </span>
            </div>

            <input
              type="range"
              min={10}
              max={200}
              step={5}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setPage(1);
              }}
              className="flex-1 min-w-[180px] accent-[#1D4ED8] cursor-pointer"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white border border-[#E3DFD7] rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="h-48 bg-[#E3DFD7]/50" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-1/3 bg-[#E3DFD7]/60 rounded" />
                  <div className="h-5 w-3/4 bg-[#E3DFD7]/80 rounded" />
                  <div className="h-3 w-1/2 bg-[#E3DFD7]/50 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : currentProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#E3DFD7] rounded-3xl p-12 text-center">
            <h3 className="text-lg font-extrabold text-[#111318]">
              No matching products found
            </h3>
            <p className="text-sm text-[#5A6070] mt-1 mb-5">
              Try clearing a filter or searching with a broader keyword.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-full bg-[#111318] text-white text-xs font-bold hover:opacity-90 transition"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white border border-[#E3DFD7] text-xs font-semibold text-[#111318] disabled:opacity-40 hover:border-[#111318] transition"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPage(n)}
                className={`w-9 h-9 rounded-full font-mono text-xs font-bold transition ${
                  page === n
                    ? "bg-[#111318] text-white"
                    : "bg-white border border-[#E3DFD7] text-[#111318] hover:border-[#111318]"
                }`}
              >
                {n}
              </button>
            ))}

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white border border-[#E3DFD7] text-xs font-semibold text-[#111318] disabled:opacity-40 hover:border-[#111318] transition"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center font-mono text-xs text-[#5A6070]">
          Loading catalog...
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
