"use client";

import { useState, useRef, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductItem } from "@/components/products/ProductCard";

import HeroSearchForm from "./HeroSearchForm";
import HeroStats from "./HeroStats";
import HeroAssetInspector from "./HeroAssetInspector";

interface Hero3DShowcaseProps {
  products: ProductItem[];
}

const SLAB_STYLES = [
  {
    cls: "top-3 left-2 border-[#1D4ED8]/40 bg-gradient-to-br from-white to-[#EBF2FF]",
    shadow: "-8px 8px 0 #1E40AF, -18px 22px 34px rgba(29,78,216,0.24)",
    activeTransform: "translateZ(72px) scale(1.06)",
    idleTransform: "translateZ(18px)",
    badge: "bg-[#1D4ED8]/10 text-[#1D4ED8]",
  },
  {
    cls: "top-16 left-24 border-[#0F766E]/40 bg-gradient-to-br from-white to-[#E6F7F5]",
    shadow: "-8px 8px 0 #0F766E, -18px 22px 34px rgba(15,118,110,0.24)",
    activeTransform: "translateZ(96px) scale(1.06)",
    idleTransform: "translateZ(48px)",
    badge: "bg-[#0F766E]/10 text-[#0F766E]",
  },
  {
    cls: "top-28 left-4 border-[#F97316]/45 bg-gradient-to-br from-white to-[#FFF0E5]",
    shadow: "-8px 8px 0 #EA580C, -18px 22px 34px rgba(249,115,22,0.26)",
    activeTransform: "translateZ(118px) scale(1.06)",
    idleTransform: "translateZ(78px)",
    badge: "bg-[#F97316]/10 text-[#F97316]",
  },
];

export default function Hero3DShowcase({ products }: Hero3DShowcaseProps) {
  const camRef = useRef<HTMLDivElement>(null);

  const [slabOffset, setSlabOffset] = useState(0);
  const [activeSlabIdx, setActiveSlabIdx] = useState(2);

  const hasProducts = products.length > 0;
  const len = products.length;

  const visibleSlabs = hasProducts
    ? [0, 1, 2].map((i) => {
        const pIdx = (slabOffset + i) % len;

        return {
          product: products[pIdx],
          pIdx,
          ...SLAB_STYLES[i],
        };
      })
    : [];

  const activeMeta = hasProducts
    ? visibleSlabs[activeSlabIdx] || visibleSlabs[1]
    : null;

  const activeProd = activeMeta?.product;

  const shiftSlabs = (dir: number) => {
    setSlabOffset((prev) => (prev + dir + len) % len);
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!camRef.current) return;

    const r = e.currentTarget.getBoundingClientRect();

    const x = ((e.clientX - r.left) / r.width - 0.5) * 14;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 10;

    camRef.current.style.transform = `translateY(-30px) rotateY(${x}deg) rotateX(${-y}deg)`;
  };

  const handleMouseLeave = () => {
    if (camRef.current) {
      camRef.current.style.transform = "translateY(-30px)";
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-[#1D4ED8] mb-4">
            <span className="w-2 h-2 rounded-full bg-[#F97316] animate-pulse" />
            Curated Digital Marketplace
          </span>

          <h1 className="text-4xl sm:text-5xl xl:text-[56px] font-extrabold tracking-tight leading-[1.03] text-[#111318]">
            Build faster with{" "}
            <em className="font-serif italic font-normal text-[#F97316] text-[1.12em]">
              crafted
            </em>{" "}
            assets.
          </h1>

          <p className="mt-4 text-[#5A6070] text-base leading-relaxed max-w-md">
            Click any floating 3D slab to inspect real UI kits, Next.js
            starters, and 3D packs from verified independent studios.
          </p>

          <HeroSearchForm className="mt-6" />
          <HeroStats />
        </div>

        <div className="lg:col-span-7">
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative h-[390px] sm:h-[460px] rounded-[28px] border border-[#E3DFD7] bg-gradient-to-br from-white/95 to-[#F7F5F0]/75 overflow-hidden flex items-center justify-center shadow-[0_28px_64px_-32px_rgba(17,19,24,0.22)]"
            style={{ perspective: "1100px" }}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(17,19,24,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,19,24,0.04) 1px, transparent 1px)",
                backgroundSize: "36px 36px",
              }}
            />

            {hasProducts && activeMeta && activeProd ? (
              <>
                <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between pointer-events-none">
                  <span className="pointer-events-auto px-3 py-1 rounded-full bg-white/90 border border-[#E3DFD7] font-mono text-[10px] font-bold text-[#111318]">
                    3D Showcase · {activeMeta.pIdx + 1} / {len}
                  </span>

                  <div className="pointer-events-auto flex items-center gap-1.5 bg-white/90 border border-[#E3DFD7] rounded-full p-1 shadow-sm">
                    <button
                      type="button"
                      onClick={() => shiftSlabs(-1)}
                      className="w-7 h-7 rounded-full hover:bg-[#F7F5F0] grid place-items-center transition"
                      aria-label="Previous product"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <div className="flex items-center gap-1 px-1">
                      {products.map((p, idx) => (
                        <button
                          key={p._id}
                          type="button"
                          onClick={() =>
                            setSlabOffset((idx - activeSlabIdx + len) % len)
                          }
                          className={`h-1.5 rounded-full transition-all ${
                            idx === activeMeta.pIdx
                              ? "w-4 bg-[#F97316]"
                              : "w-1.5 bg-[#111318]/20"
                          }`}
                          aria-label={`View ${p.name}`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => shiftSlabs(1)}
                      className="w-7 h-7 rounded-full hover:bg-[#F7F5F0] grid place-items-center transition"
                      aria-label="Next product"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={camRef}
                  className="transition-transform duration-200 ease-out"
                  style={{
                    transform: "translateY(-30px)",
                    transformStyle: "preserve-3d",
                  }}
                >
                  <div
                    className="relative w-[300px] h-[280px] scale-75 sm:scale-100"
                    style={{
                      transform: "rotateX(54deg) rotateZ(-40deg)",
                      transformStyle: "preserve-3d",
                    }}
                  >
                    {visibleSlabs.map((slab, i) => {
                      const isActive = activeSlabIdx === i;

                      return (
                        <button
                          key={`${slab.product._id}-${i}`}
                          type="button"
                          onClick={() => setActiveSlabIdx(i)}
                          className={`absolute w-[174px] h-[174px] rounded-[22px] border p-2.5 text-left transition-all duration-300 ${slab.cls} ${
                            isActive ? "z-20 opacity-100" : "opacity-85"
                          }`}
                          style={{
                            transform: isActive
                              ? slab.activeTransform
                              : slab.idleTransform,
                            boxShadow: slab.shadow,
                          }}
                        >
                          <div className="w-full h-full bg-white rounded-xl border border-[#E3DFD7] p-2 flex flex-col justify-between overflow-hidden">
                            <img
                              src={slab.product.thumbnail}
                              alt={slab.product.name}
                              className="w-full h-24 object-cover rounded-lg border border-[#E3DFD7]/60"
                            />

                            <div className="flex items-center justify-between gap-1 pt-1">
                              <span className="font-extrabold text-[10px] text-[#111318] truncate">
                                {slab.product.name}
                              </span>

                              <span className="font-mono text-[10px] font-bold text-[#111318] shrink-0">
                                $
                                {slab.product.discountPrice ??
                                  slab.product.price}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <HeroAssetInspector
                  product={activeProd}
                  badgeClass={activeMeta.badge}
                />
              </>
            ) : (
              <div className="relative z-10 max-w-sm px-8 text-center">
                <div className="text-5xl mb-4">✦</div>

                <h2 className="text-xl font-bold text-[#111318]">
                  Discover your next creative asset.
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-[#5A6070]">
                  Explore our marketplace for premium digital products created
                  by independent creators.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
