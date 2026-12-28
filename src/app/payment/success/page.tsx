"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  LayoutDashboard,
  ArrowRight,
  Mail,
} from "lucide-react";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const amount = searchParams.get("amount");
  const currency = searchParams.get("currency");

  const isValidReceipt =
    orderId &&
    amount &&
    Number.isFinite(Number(amount)) &&
    Number(amount) >= 0 &&
    currency === "BDT";

  if (!isValidReceipt) {
    return (
      <main className="bg-[#F7F5F0] min-h-[calc(100vh-80px)] py-16 px-4 sm:px-6 flex items-center justify-center">
        <div className="w-full max-w-xl bg-white border border-[#E3DFD7] rounded-3xl p-8 sm:p-10 text-center shadow-[0_24px_56px_-28px_rgba(17,19,24,0.18)]">
          <h1 className="text-2xl font-extrabold text-[#111318]">
            Receipt unavailable
          </h1>
          <p className="text-sm text-[#5A6070] mt-3">
            We couldn't load your payment receipt. Please check your purchase
            history.
          </p>
          <Link
            href="/dashboard/buyer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 mt-6 rounded-full bg-[#1D4ED8] text-white text-sm font-bold"
          >
            Go to My Downloads
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-[#F7F5F0] min-h-[calc(100vh-80px)] py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-xl bg-white border border-[#E3DFD7] rounded-3xl p-8 sm:p-10 text-center shadow-[0_24px_56px_-28px_rgba(17,19,24,0.18)]">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#0F766E]/10 border border-[#0F766E]/20 grid place-items-center text-[#0F766E] mb-6">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#0F766E]">
          Payment Confirmed
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#111318] mt-1.5">
          Thank you for your order!
        </h1>
        <p className="text-sm text-[#5A6070] mt-2 leading-relaxed max-w-md mx-auto">
          Your digital assets are now unlocked and ready to download.
        </p>

        <div className="mt-7 rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-5 text-left space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[#5A6070]">Order ID</span>
            <span className="font-mono font-bold text-[#111318] break-all text-right">
              {orderId}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#5A6070]">Amount Paid</span>
            <span className="font-mono font-bold text-[#0F766E]">
              ৳{Number(amount).toFixed(2)} BDT
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#5A6070]">Delivery</span>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#111318]">
              <Download className="w-3.5 h-3.5 text-[#1D4ED8]" />
              Instant Download Ready
            </span>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/dashboard/buyer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:opacity-95 transition"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Go to My Downloads</span>
          </Link>
          <Link
            href="/explore"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white border border-[#E3DFD7] text-[#111318] text-sm font-semibold hover:border-[#111318] transition"
          >
            <span>Explore More</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <p className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#5A6070]">
          <Mail className="w-3.5 h-3.5" />
          Need help? Contact hello@pixelmart.io
        </p>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center font-mono text-xs text-[#5A6070]">
          Confirming order...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
