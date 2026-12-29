"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import {
  X,
  Sparkles,
  Search,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
interface AIRecommendation {
  _id: string;
  name: string;
  description: string;
  categoryName: string;
  sellerName: string;
  regularPrice: number;
  discountPrice?: number;
  thumbnail?: {
    url: string;
  };
  recommendationReason: string;
}

interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
}

interface AICuratorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AICuratorDrawer({
  isOpen,
  onClose,
}: AICuratorDrawerProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AIRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const loadCategories = async () => {
      setCategoriesLoading(true);
      setCategoryError(null);

      try {
        const response = await fetch(`${API_URL}/api/categories`);

        if (!response.ok) {
          throw new Error("Failed to load categories.");
        }

        const data = await response.json();
        setCategories(data.categories ?? []);
      } catch {
        setCategoryError("Unable to load categories.");
      } finally {
        setCategoriesLoading(false);
      }
    };

    loadCategories();
  }, [isOpen]);

  if (!isOpen) return null;

  const runSearch = async (searchText: string) => {
    const trimmed = searchText.trim();

    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const res = await fetch(`${API_URL}/api/ai/recommendations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: trimmed,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || "Unable to generate recommendations.");
      }

      setResults(json.recommendations ?? []);
    } catch {
      setResults([]);
      setError(
        "Could not fetch AI recommendations right now. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

 const handleCategoryClick = (category: Category) => {
   const prompt = `Recommend the best products from the ${category.name} category.`;

   setQuery(prompt);
   runSearch(prompt);
 };


  return (
    <div
      className="fixed inset-0 z-50 bg-[#111318]/40 backdrop-blur-sm flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="AI Product Curator"
    >
      <aside className="w-full max-w-md h-full bg-white shadow-2xl flex flex-col">
        <div className="px-6 py-5 border-b border-[#E3DFD7] bg-[#1D4ED8]/5 flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold text-[#1D4ED8] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              AI Product Curator
            </div>
            <h2 className="font-extrabold text-lg text-[#111318]">
              Find the right asset
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Curator"
            className="w-9 h-9 rounded-full border border-[#E3DFD7] bg-white grid place-items-center text-[#111318] hover:border-[#111318] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <p className="text-sm text-[#5A6070] leading-relaxed">
            Describe what you are building and we will match approved templates,
            UI kits, and source code from the catalog.
          </p>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#5A6070] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Next.js SaaS dashboard..."
                maxLength={500}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318] focus:bg-white transition"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-4 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-bold hover:opacity-95 disabled:opacity-50 transition shrink-0"
            >
              Ask
            </button>
          </form>

          <div className="space-y-2">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5A6070]">
              Explore by category
            </p>

            {categoriesLoading && (
              <div className="flex items-center gap-2 text-xs text-[#5A6070]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Loading categories...
              </div>
            )}

            {!categoriesLoading && categoryError && (
              <p className="text-xs text-[#F97316]">{categoryError}</p>
            )}

            {!categoriesLoading &&
              !categoryError &&
              categories.length === 0 && (
                <p className="text-xs text-[#5A6070]">
                  No active categories available.
                </p>
              )}

            {!categoriesLoading && categories.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category._id}
                    type="button"
                    disabled={loading}
                    onClick={() => handleCategoryClick(category)}
                    className="px-3 py-1.5 rounded-full bg-[#F7F5F0] border border-[#E3DFD7] text-xs font-semibold text-[#111318] hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-50 transition"
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2">
            {loading && (
              <div className="flex items-center gap-2 font-mono text-xs text-[#1D4ED8] py-6 justify-center">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Matching approved catalog...</span>
              </div>
            )}

            {!loading && error && (
              <div className="rounded-2xl bg-[#F97316]/10 border border-[#F97316]/25 p-4 flex items-start gap-2.5 text-xs text-[#111318]">
                <AlertCircle className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {!loading && !error && hasSearched && results.length === 0 && (
              <div className="rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-6 text-center">
                <p className="font-bold text-sm text-[#111318]">
                  No exact matches found
                </p>
                <p className="text-xs text-[#5A6070] mt-1 mb-4">
                  Try a broader keyword like &ldquo;dashboard&rdquo;,
                  &ldquo;Figma&rdquo;, or &ldquo;API&rdquo;.
                </p>
                <Link
                  href="/explore"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111318] text-white text-xs font-bold"
                >
                  Browse All Assets
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {!loading && results.length > 0 && (
              <div className="space-y-3">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5A6070]">
                  Recommended Matches ({results.length})
                </div>

                {results.map((product) => (
                  <div
                    key={product._id}
                    className="rounded-2xl border border-[#E3DFD7] p-3 flex items-center gap-3 hover:border-[#CFC9BE] transition"
                  >
                    {product.thumbnail?.url ? (
                      <img
                        src={product.thumbnail.url}
                        alt={product.name}
                        className="w-14 h-12 rounded-xl object-cover border border-[#E3DFD7] bg-[#F7F5F0] shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-12 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] shrink-0 grid place-items-center text-[9px] text-[#5A6070]">
                        No preview
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm text-[#111318] truncate">
                        {product.name}
                      </h3>

                      <p className="text-xs text-[#5A6070]">
                        {product.categoryName} ·{" "}
                        <span className="font-mono font-bold text-[#111318]">
                          ৳{product.discountPrice ?? product.regularPrice}
                        </span>
                      </p>

                      <p className="text-[11px] text-[#5A6070] mt-1 line-clamp-2">
                        {product.recommendationReason}
                      </p>
                    </div>

                    <Link
                      href={`/products/${product._id}`}
                      onClick={onClose}
                      className="px-3 py-1.5 rounded-full bg-[#111318] text-white text-xs font-bold hover:opacity-90 transition shrink-0"
                    >
                      View
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
