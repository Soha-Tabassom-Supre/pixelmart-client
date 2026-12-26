"use client";

import { useState } from "react";
import Link from "next/link";
import { X, Trash2, ShoppingBag, Tag, ArrowRight } from "lucide-react";
import { ProductItem } from "@/components/products/ProductCard";

interface CartDrawerProps {
  isOpen: boolean;
  items: (ProductItem & { quantity: number })[];
  onClose: () => void;
  onRemoveItem: (productId: string) => void;
  onClearCart?: () => void;
}

export default function CartDrawer({
  isOpen,
  items,
  onClose,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + (item.discountPrice ?? item.price) * item.quantity,
    0,
  );

  const discount = appliedCoupon === "PIXEL20" ? Math.round(subtotal * 0.2) : 0;

  const total = Math.max(0, subtotal - discount);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();

    if (!code) {
      setAppliedCoupon(null);
      setCouponError(null);
      return;
    }

    if (code === "PIXEL20") {
      setAppliedCoupon("PIXEL20");
      setCouponError(null);
    } else {
      setAppliedCoupon(null);
      setCouponError("Invalid coupon code. Try PIXEL20 for 20% off.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111318]/40 backdrop-blur-sm flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <aside className="w-full max-w-md h-full bg-white shadow-2xl flex flex-col">
        <div className="px-6 py-5 border-b border-[#E3DFD7] flex items-center justify-between">
          <div>
            <h2 className="font-extrabold text-lg text-[#111318]">Your Cart</h2>
            <p className="font-mono text-xs text-[#5A6070]">
              {items.length} {items.length === 1 ? "item" : "items"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && onClearCart && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-semibold text-[#5A6070] hover:text-[#F97316] transition px-2 py-1"
              >
                Clear
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Cart"
              className="w-9 h-9 rounded-full border border-[#E3DFD7] grid place-items-center text-[#111318] hover:border-[#111318] transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length > 0 ? (
            <ul className="divide-y divide-[#E3DFD7]">
              {items.map((item) => {
                const price = item.discountPrice ?? item.price;

                return (
                  <li
                    key={item._id}
                    className="py-4 first:pt-0 flex items-center gap-3.5"
                  >
                    <Link
                      href={`/products/${item._id}`}
                      onClick={onClose}
                      className="w-16 h-14 rounded-xl overflow-hidden border border-[#E3DFD7] bg-[#F7F5F0] shrink-0"
                    >
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item._id}`}
                        onClick={onClose}
                        className="font-bold text-sm text-[#111318] hover:text-[#1D4ED8] transition truncate block"
                      >
                        {item.name}
                      </Link>

                      <div className="font-mono text-[11px] text-[#5A6070] mt-0.5">
                        {item.fileType ?? "Digital Product"}
                      </div>

                      <div className="font-mono text-[10px] text-[#5A6070]">
                        Qty: {item.quantity}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="font-mono font-bold text-sm text-[#111318]">
                          ${price * item.quantity}
                        </div>

                        {item.discountPrice !== undefined &&
                          item.discountPrice < item.price && (
                            <div className="font-mono text-[10px] text-[#5A6070] line-through">
                              ${item.price * item.quantity}
                            </div>
                          )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item._id)}
                        aria-label={`Remove ${item.name}`}
                        className="w-8 h-8 rounded-full hover:bg-[#F97316]/10 text-[#5A6070] hover:text-[#F97316] grid place-items-center transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] grid place-items-center text-[#5A6070] mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>

              <h3 className="font-bold text-base text-[#111318]">
                Your cart is empty
              </h3>

              <p className="text-sm text-[#5A6070] mt-1 max-w-xs">
                Explore curated templates, UI kits, and 3D packs to add them to
                your cart.
              </p>

              <Link
                href="/explore"
                onClick={onClose}
                className="mt-5 px-5 py-2.5 rounded-full bg-[#111318] text-white text-xs font-bold hover:opacity-90 transition"
              >
                Explore Products
              </Link>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#E3DFD7] bg-[#F7F5F0] space-y-4">
            <div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#5A6070] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />

                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleApplyCoupon();
                      }
                    }}
                    placeholder="Coupon (PIXEL20)"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E3DFD7] bg-white text-sm text-[#111318] outline-none focus:border-[#111318]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-xl bg-white border border-[#E3DFD7] text-xs font-bold text-[#111318] hover:border-[#111318] transition"
                >
                  Apply
                </button>
              </div>

              {couponError && (
                <p className="text-xs font-semibold text-[#F97316] mt-1.5">
                  {couponError}
                </p>
              )}

              {appliedCoupon && (
                <p className="text-xs font-semibold text-[#0F766E] mt-1.5">
                  Coupon {appliedCoupon} applied — 20% off!
                </p>
              )}
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5A6070]">
                <span>Subtotal</span>
                <span className="font-mono">${subtotal}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-[#0F766E]">
                  <span>Discount (PIXEL20)</span>
                  <span className="font-mono">-${discount}</span>
                </div>
              )}

              <div className="flex justify-between font-extrabold text-base text-[#111318] pt-2 border-t border-[#E3DFD7]">
                <span>Total</span>
                <span className="font-mono">${total}</span>
              </div>
            </div>

            <Link
              href={
                appliedCoupon
                  ? `/checkout?coupon=${appliedCoupon}`
                  : "/checkout"
              }
              onClick={onClose}
              className="w-full py-3 rounded-full bg-[#1D4ED8] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-95 transition"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
