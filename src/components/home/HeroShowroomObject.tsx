"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ProductItem } from "@/components/products/ProductCard";

export type ShowroomVariant = "browser" | "book" | "poster" | "pedestal";


export function resolveShowroomVariant(product: ProductItem): ShowroomVariant {
  const hay =
    `${product.category} ${product.fileType} ${product.name}`.toLowerCase();

  if (/(book|ebook|e-book|guide|pdf|doc)/.test(hay)) return "book";
  if (/(3d|illustration|model|clay|blender|obj|glb)/.test(hay))
    return "pedestal";
  if (
    /(graphic|poster|font|type|typography|icon|pack|vector|design|presentation|deck)/.test(
      hay,
    )
  ) {
    return "poster";
  }
  return "browser";
}

interface HeroShowroomObjectProps {
  product: ProductItem;
  isActive: boolean;
  onSelect: () => void;
  className?: string;
  style?: React.CSSProperties;
}


export default function HeroShowroomObject({
  product,
  isActive,
  onSelect,
  className = "",
  style,
}: HeroShowroomObjectProps) {
  const prefersReducedMotion = useReducedMotion();
  const variant = resolveShowroomVariant(product);
  const price = Number(product.discountPrice ?? product.price ?? 0);

  return (
    <motion.button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      aria-label={
        isActive
          ? `Open details for ${product.name}`
          : `Bring ${product.name} to spotlight`
      }
      aria-pressed={isActive}
      whileHover={
        prefersReducedMotion
          ? undefined
          : { y: -8, scale: isActive ? 1.01 : 1.03 }
      }
      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 420, damping: 28, mass: 0.6 }}
      className={`group pointer-events-auto text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-2xl cursor-pointer transition-opacity duration-150 ${
        isActive
          ? "z-20 opacity-100 ring-1 ring-white/75"
          : "z-10 hover:z-30 opacity-80 hover:opacity-100"
      } ${className}`}
      style={{
        transformStyle: "preserve-3d",
        willChange: "transform, opacity",
        ...style,
      }}
    >

      <motion.div
        animate={
          isActive && !prefersReducedMotion ? { y: [0, -7, 0] } : { y: 0 }
        }
        transition={
          isActive && !prefersReducedMotion
            ? { duration: 4.8, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.25 }
        }
      >

        {variant === "browser" && (
          <div
            className={`w-[210px] sm:w-[245px] rounded-2xl bg-white border overflow-hidden transition-shadow duration-300 ${
              isActive
                ? "border-[#1D4ED8]/55 shadow-[0_28px_60px_-20px_rgba(29,78,216,0.34)]"
                : "border-[#E3DFD7] shadow-[0_18px_38px_-20px_rgba(17,19,24,0.22)]"
            }`}
          >
            <div className="h-7 px-3 bg-[#F7F5F0] border-b border-[#E3DFD7] flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#F97316]/80" />
                <span className="w-2 h-2 rounded-full bg-[#D97706]/80" />
                <span className="w-2 h-2 rounded-full bg-[#0F766E]/80" />
              </div>
              <span className="font-mono text-[9px] text-[#5A6070] truncate max-w-[100px]">
                {product.fileType}
              </span>
            </div>
            <div className="h-[118px] sm:h-[132px] w-full bg-[#F7F5F0] overflow-hidden">
              <img
                src={product.thumbnail}
                alt={product.name}
                loading="eager"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="px-3 py-2 flex items-center justify-between gap-2 bg-white border-t border-[#E3DFD7]/60">
              <span className="text-[11px] font-bold text-[#111318] truncate">
                {product.name}
              </span>
              <span className="font-mono text-[10px] font-bold text-[#1D4ED8] shrink-0">
                ৳{price.toLocaleString("en-BD")}
              </span>
            </div>
          </div>
        )}

      
        {variant === "book" && (
          <div
            className={`relative w-[150px] sm:w-[172px] h-[205px] sm:h-[228px] rounded-r-xl rounded-l-sm bg-[#111318] border overflow-hidden transition-shadow duration-300 ${
              isActive
                ? "border-[#F97316]/60 shadow-[-12px_16px_30px_-10px_rgba(17,19,24,0.36)]"
                : "border-[#E3DFD7] shadow-[-8px_12px_24px_-12px_rgba(17,19,24,0.26)]"
            }`}
          >
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/50 to-transparent z-10 pointer-events-none"
            />
            <img
              src={product.thumbnail}
              alt={product.name}
              loading="eager"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#111318]/90 via-[#111318]/50 to-transparent text-white">
              <div className="font-mono text-[8.5px] uppercase tracking-wider text-white/80">
                {product.fileType}
              </div>
              <div className="text-[11px] font-bold leading-snug line-clamp-2">
                {product.name}
              </div>
            </div>
          </div>
        )}


        {variant === "pedestal" && (
          <div className="relative w-[178px] sm:w-[200px]">
            <div
              className={`rounded-2xl bg-white p-2 border overflow-hidden transition-shadow duration-300 ${
                isActive
                  ? "border-[#0F766E]/55 shadow-[0_28px_56px_-18px_rgba(15,118,110,0.32)]"
                  : "border-[#E3DFD7] shadow-[0_18px_36px_-18px_rgba(17,19,24,0.22)]"
              }`}
            >
              <div className="h-[146px] sm:h-[164px] w-full rounded-xl overflow-hidden bg-[#F7F5F0]">
                <img
                  src={product.thumbnail}
                  alt={product.name}
                  loading="eager"
                  className="w-full h-full object-contain p-1 transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="pt-2 px-1 flex items-center justify-between gap-2 bg-white">
                <span className="text-[11px] font-bold text-[#111318] truncate">
                  {product.name}
                </span>
                <span className="font-mono text-[10px] font-bold text-[#0F766E] shrink-0">
                  ৳{price.toLocaleString("en-BD")}
                </span>
              </div>
            </div>
            <div
              aria-hidden="true"
              className="mx-3 h-2 -mt-0.5 rounded-b-xl bg-gradient-to-b from-[#E3DFD7] to-transparent opacity-80"
            />
          </div>
        )}


        {variant === "poster" && (
          <div className="relative w-[176px] sm:w-[198px]">
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-xl bg-[#F7F5F0] border border-[#E3DFD7] translate-x-2.5 translate-y-2.5 -z-10"
            />
            <div
              className={`rounded-xl bg-white p-2 border transition-shadow duration-300 ${
                isActive
                  ? "border-[#111318]/35 shadow-[0_26px_52px_-20px_rgba(17,19,24,0.3)]"
                  : "border-[#E3DFD7] shadow-[0_16px_34px_-20px_rgba(17,19,24,0.22)]"
              }`}
            >
              <div className="h-[138px] sm:h-[154px] w-full rounded-lg overflow-hidden bg-[#F7F5F0]">
                <img
                  src={product.thumbnail}
                  alt={product.name}
                  loading="eager"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="pt-2 px-0.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#111318] truncate">
                  {product.name}
                </span>
                <span className="font-mono text-[10px] font-bold text-[#5A6070] shrink-0">
                  ৳{price.toLocaleString("en-BD")}
                </span>
              </div>
            </div>
          </div>
        )}
      </motion.div>

   
      <span
        aria-hidden="true"
        className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-[#111318]/85 text-white"
      >
        {isActive ? "Open details ↗" : "Bring to front"}
      </span>
    </motion.button>
  );
}
