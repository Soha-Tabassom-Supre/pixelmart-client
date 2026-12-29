"use client";

import { useState, useRef, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { ProductItem } from "@/components/products/ProductCard";
import HeroSearchForm from "./HeroSearchForm";
import HeroAssetInspector from "./HeroAssetInspector";
import HeroShowroomObject from "./HeroShowroomObject";

interface Hero3DShowcaseProps {
  products: ProductItem[];
}


const HERO_COPY = {
  eyebrow: "A marketplace built for creators, makers & digital dreamers.",
  headlineLead: "Create more .",
  headlineAccent: "Dream bigger.",
  headlineTail: "Build faster",
  description:
    "Discover premium digital products, creative resources, and ready-to-use tools from independent creators around the world.",
  ctaLabel: "Explore Products",
  ctaHref: "/explore",
  note: "Made by independent designers & developers.",
};

const AUTO_ROTATE_MS = 3000;

const STAGE_SLOTS = [
  {
    positionClass:
      "left-2 sm:left-4 top-1/2 -translate-y-[54%] z-10 hover:z-30",
    transform: "rotateY(18deg) rotateX(5deg) translateZ(8px) scale(0.76)",
  },
  {
    positionClass: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-[56%] z-20",
    transform: "rotateY(0deg) rotateX(0deg) translateZ(60px) scale(1.02)",
  },
  {
    positionClass:
      "right-2 sm:right-4 top-1/2 -translate-y-[54%] z-10 hover:z-30",
    transform: "rotateY(-18deg) rotateX(5deg) translateZ(8px) scale(0.76)",
  },
];


export default function Hero3DShowcase({ products }: Hero3DShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number>(0);

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeProducts = useMemo(
    () => (Array.isArray(products) ? products : []),
    [products],
  );

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(safeProducts.map((p) => p.category).filter(Boolean)),
    );
    return ["All", ...unique.slice(0, 4)];
  }, [safeProducts]);

  const filteredProducts = useMemo(() => {
    if (safeProducts.length === 0) return [];
    if (selectedCategory === "All") return safeProducts;
    const matches = safeProducts.filter((p) => p.category === selectedCategory);
    return matches.length > 0 ? matches : safeProducts;
  }, [safeProducts, selectedCategory]);

  const total = filteredProducts.length;
  const safeActiveIdx = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const activeProduct = total > 0 ? filteredProducts[safeActiveIdx] : null;

  useEffect(() => {
    setActiveIndex(0);
  }, [selectedCategory, total]);

  const handlePrev = useCallback(() => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleNext = useCallback(() => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);


  useEffect(() => {
    if (prefersReducedMotion || isPaused || total <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTO_ROTATE_MS);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, isPaused, total]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA")
      )
        return;
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePrev, handleNext]);

  const ambientGlowColor = useMemo(() => {
    const hay =
      `${activeProduct?.category || ""} ${activeProduct?.fileType || ""}`.toLowerCase();
    if (/(book|ebook|pdf)/.test(hay)) return "rgba(249,115,22,0.45)";
    if (/(3d|illustration|clay)/.test(hay)) return "rgba(15,118,110,0.45)";
    if (/(graphic|poster|font|deck)/.test(hay)) return "rgba(17,19,24,0.28)";
    return "rgba(29,78,216,0.45)";
  }, [activeProduct]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsPaused(true);
    if (prefersReducedMotion || !stageRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -6;
    stageRef.current.style.transform = `rotateY(${x.toFixed(2)}deg) rotateX(${y.toFixed(2)}deg)`;
  };

  const handleMouseLeave = () => {
    setIsPaused(false);
    if (stageRef.current) {
      stageRef.current.style.transform = "rotateY(0deg) rotateX(0deg)";
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.changedTouches[0].screenX;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const delta = e.changedTouches[0].screenX - touchStartX.current;
    if (Math.abs(delta) > 42) {
      if (delta < 0) handleNext();
      else handlePrev();
    }
  };

  if (total === 0) return null;

  const visibleSlots =
    total === 1
      ? [
          {
            product: filteredProducts[0],
            productIdx: 0,
            slot: STAGE_SLOTS[1],
            isActive: true,
          },
        ]
      : [
          {
            product: filteredProducts[(safeActiveIdx - 1 + total) % total],
            productIdx: (safeActiveIdx - 1 + total) % total,
            slot: STAGE_SLOTS[0],
            isActive: false,
          },
          {
            product: filteredProducts[safeActiveIdx],
            productIdx: safeActiveIdx,
            slot: STAGE_SLOTS[1],
            isActive: true,
          },
          {
            product: filteredProducts[(safeActiveIdx + 1) % total],
            productIdx: (safeActiveIdx + 1) % total,
            slot: STAGE_SLOTS[2],
            isActive: false,
          },
        ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
     
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 flex flex-col justify-center space-y-5"
        >
          <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-[#1D4ED8]">
            <span className="w-2 h-2 rounded-full bg-[#F97316]" />
            {HERO_COPY.eyebrow}
          </span>

          <h1 className="text-4xl sm:text-5xl xl:text-[56px] font-extrabold tracking-tight leading-[1.04] text-[#111318]">
            {HERO_COPY.headlineLead}{" "}
            <em className="font-serif italic font-normal text-[#F97316] text-[1.12em]">
              {HERO_COPY.headlineAccent}
            </em>{" "}
            {HERO_COPY.headlineTail}
          </h1>

          <p className="text-[#5A6070] text-[15px] sm:text-base leading-relaxed max-w-md">
            {HERO_COPY.description}
          </p>

          <HeroSearchForm />

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
            <Link
              href={HERO_COPY.ctaHref}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#111318] hover:text-[#1D4ED8] transition"
            >
              <span>{HERO_COPY.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <span className="hidden sm:inline text-[#E3DFD7]">|</span>
            <p className="text-xs text-[#5A6070]">{HERO_COPY.note}</p>
          </div>
        </motion.div>

       
        <div className="lg:col-span-7">
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative flex flex-col justify-between min-h-[440px] sm:min-h-[490px] lg:min-h-[510px] rounded-[28px] border border-[#E3DFD7] bg-gradient-to-br from-white/95 via-[#F7F5F0]/80 to-white/90 overflow-hidden shadow-[0_28px_64px_-32px_rgba(17,19,24,0.18)]"
            style={{ perspective: "1200px" }}
          >
         
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-[380px] h-[300px] rounded-full opacity-35 blur-[52px] transition-all duration-700"
              style={{
                background: `radial-gradient(circle, ${ambientGlowColor}, transparent 70%)`,
              }}
            />

          
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(17,19,24,0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,19,24,0.032) 1px, transparent 1px)",
                backgroundSize: "40px 40px",
              }}
            />

           
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(247,245,240,0.65)_100%)]"
            />

     
            <div className="relative z-30 flex flex-wrap items-center justify-between gap-2 p-3.5 sm:p-4">
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="tablist"
                aria-label="Showroom categories"
              >
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold transition ${
                      selectedCategory === cat
                        ? "bg-[#111318] text-white shadow-sm"
                        : "bg-white/90 border border-[#E3DFD7] text-[#5A6070] hover:text-[#111318]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 bg-white/90 border border-[#E3DFD7] rounded-full p-1 shadow-sm">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous product"
                  className="w-7 h-7 rounded-full hover:bg-[#F7F5F0] grid place-items-center text-[#111318] transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-mono text-[10px] font-bold text-[#5A6070] px-1.5">
                  {safeActiveIdx + 1} / {total}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next product"
                  className="w-7 h-7 rounded-full hover:bg-[#F7F5F0] grid place-items-center text-[#111318] transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

         
            <div
              ref={stageRef}
              className="relative flex-1 min-h-[280px] sm:min-h-[320px] w-full transition-transform duration-300 ease-out select-none touch-pan-y"
              style={{ transformStyle: "preserve-3d" }}
            >
              {visibleSlots.map(
                ({ product, productIdx, slot, isActive }, idx) => (
                  <HeroShowroomObject
                    key={`${product._id}-${idx}`}
                    product={product}
                    isActive={isActive}
                    onSelect={() => {
                      if (isActive) {
                        router.push(`/products/${product._id}`);
                      } else {
                        setActiveIndex(productIdx);
                      }
                    }}
                    className={`absolute ${slot.positionClass} ${
                      visibleSlots.length === 3 && !isActive
                        ? "hidden sm:block"
                        : "block"
                    }`}
                    style={{ transform: slot.transform }}
                  />
                ),
              )}
            </div>

           
            <motion.div
              aria-hidden="true"
              animate={
                prefersReducedMotion
                  ? undefined
                  : { scaleX: [1, 0.88, 1], opacity: [0.24, 0.14, 0.24] }
              }
              transition={
                prefersReducedMotion
                  ? undefined
                  : { duration: 4.8, repeat: Infinity, ease: "easeInOut" }
              }
              className="pointer-events-none absolute bottom-[86px] sm:bottom-[92px] left-1/2 -translate-x-1/2 w-[180px] sm:w-[220px] h-4 rounded-full bg-[#111318]/25 blur-md z-10"
            />

           
            {activeProduct && <HeroAssetInspector product={activeProduct} />}
          </div>
        </div>
      </div>
    </section>
  );
}
