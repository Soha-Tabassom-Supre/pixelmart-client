"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Clock, RefreshCw, LayoutDashboard, Mail } from "lucide-react";

function PaymentPendingContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  return (
    <main className="bg-[#F7F5F0] min-h-[calc(100vh-80px)] py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-xl bg-white border border-[#E3DFD7] rounded-3xl p-8 sm:p-10 text-center shadow-[0_24px_56px_-28px_rgba(17,19,24,0.18)]">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#1D4ED8]/10 border border-[#1D4ED8]/20 grid place-items-center text-[#1D4ED8] mb-6">
          <Clock className="w-8 h-8 animate-pulse" />
        </div>

        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#1D4ED8]">
          Payment Verification in Progress
        </span>

        <h1 className="text-3xl font-extrabold tracking-tight text-[#111318] mt-1.5">
          Your payment is pending
        </h1>

        <p className="text-sm text-[#5A6070] mt-2 leading-relaxed max-w-md mx-auto">
          We&apos;re waiting for confirmation from the payment gateway. Once
          verified, your downloads will unlock automatically in your Buyer
          Dashboard.
        </p>

        <div className="mt-7 rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-5 text-left space-y-2.5 text-sm">
          {orderId && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#5A6070]">Order ID</span>
              <span className="font-mono font-bold text-[#111318] break-all">
                {orderId}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <span className="text-[#5A6070]">Status</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#1D4ED8]/10 text-[#1D4ED8] font-mono text-xs font-bold">
              Awaiting Confirmation
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[#5A6070]">Typical Wait</span>
            <span className="font-mono text-xs font-semibold text-[#111318]">
              1 – 5 minutes
            </span>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:opacity-95 transition"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Check Status</span>
          </button>

          <Link
            href="/dashboard/buyer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white border border-[#E3DFD7] text-[#111318] text-sm font-semibold hover:border-[#111318] transition"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Buyer Dashboard</span>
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

export default function PaymentPendingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center font-mono text-xs text-[#5A6070]">
          Checking payment status...
        </div>
      }
    >
      <PaymentPendingContent />
    </Suspense>
  );
}
