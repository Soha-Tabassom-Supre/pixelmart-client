"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import type { ProductItem } from "@/components/products/ProductCard";

interface HeroAssetInspectorProps {
  product: ProductItem;
  badgeClass?: string;
}

export default function HeroAssetInspector({
  product,
  badgeClass = "bg-[#1D4ED8]/10 text-[#1D4ED8]",
}: HeroAssetInspectorProps) {
  const displayPrice = product.discountPrice ?? product.price;

  return (
    <div className="absolute bottom-4 left-4 right-4 z-30 rounded-2xl bg-white/95 backdrop-blur-md border border-[#E3DFD7] p-3.5 shadow-[0_18px_36px_-18px_rgba(17,19,24,0.22)] flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={product.thumbnail}
          alt={product.name}
          className="w-16 h-12 rounded-xl object-cover border border-[#E3DFD7] shrink-0"
        />

        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span
              className={`px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold ${badgeClass}`}
            >
              {product.category}
            </span>

            <span className="font-mono text-[10px] text-[#5A6070]">
              {product.fileType}
            </span>

            <span className="inline-flex items-center gap-0.5 font-mono text-[10px] font-bold text-[#D97706]">
              <Star className="w-3 h-3 fill-current" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <div className="font-bold text-sm text-[#111318] truncate">
            {product.name}{" "}
            <span className="font-normal text-xs text-[#5A6070]">
              by {product.sellerName}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Link
          href={`/products/${product._id}`}
          className="px-3.5 py-2 rounded-full bg-white border border-[#E3DFD7] text-xs font-semibold text-[#111318] hover:border-[#111318] transition"
        >
          Inspect Details
        </Link>

        <Link
          href={`/products/${product._id}`}
          className="px-4 py-2 rounded-full bg-[#1D4ED8] text-white text-xs font-bold font-mono hover:opacity-95 transition"
        >
          View ${displayPrice}
        </Link>
      </div>
    </div>
  );
}
