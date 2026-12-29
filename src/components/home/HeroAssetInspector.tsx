"use client";

import Link from "next/link";
import { Star, ArrowUpRight } from "lucide-react";
import type { ProductItem } from "@/components/products/ProductCard";

interface HeroAssetInspectorProps {
  product: ProductItem;
  badgeClass?: string;
}

export default function HeroAssetInspector({
  product,
  badgeClass = "bg-[#1D4ED8]/10 text-[#1D4ED8]",
}: HeroAssetInspectorProps) {
  const displayPrice = Number(product.discountPrice ?? product.price ?? 0);
  const rating = Number(product.rating ?? 0);

  return (
    <div className="absolute bottom-3.5 left-3.5 right-3.5 z-30 rounded-2xl bg-white/95 backdrop-blur-md border border-[#E3DFD7] p-3 sm:p-3.5 shadow-[0_18px_36px_-18px_rgba(17,19,24,0.2)] flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <img
          src={product.thumbnail}
          alt={product.name}
          className="w-12 h-11 rounded-xl object-cover border border-[#E3DFD7] bg-[#F7F5F0] shrink-0"
        />

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
            <span
              className={`px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold ${badgeClass}`}
            >
              {product.category}
            </span>

            {product.fileType && (
              <span className="font-mono text-[10px] text-[#5A6070]">
                {product.fileType}
              </span>
            )}

            <span className="inline-flex items-center gap-0.5 font-mono text-[10px] font-bold text-[#D97706]">
              <Star className="w-3 h-3 fill-current" />
              {rating.toFixed(1)}
            </span>
          </div>

          <div className="font-bold text-sm text-[#111318] truncate">
            {product.name}{" "}
            {product.sellerName && (
              <span className="font-normal text-xs text-[#5A6070]">
                by {product.sellerName}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <span className="font-mono font-extrabold text-sm text-[#111318]">
          ৳{displayPrice.toLocaleString("en-BD")}
        </span>

        <Link
          href={`/products/${product._id}`}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#111318] text-white text-xs font-bold hover:opacity-90 transition"
        >
          <span>View Product</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
