
import Link from 'next/link';
import { Ban, ShoppingBag, ArrowRight } from 'lucide-react';

export default function PaymentCancelledPage() {
  return (
    <main className="bg-[#F7F5F0] min-h-[calc(100vh-80px)] py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-xl bg-white border border-[#E3DFD7] rounded-3xl p-8 sm:p-10 text-center shadow-[0_24px_56px_-28px_rgba(17,19,24,0.18)]">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#111318]/5 border border-[#E3DFD7] grid place-items-center text-[#5A6070] mb-6">
          <Ban className="w-8 h-8" />
        </div>

        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#5A6070]">
          Checkout Cancelled
        </span>

        <h1 className="text-3xl font-extrabold tracking-tight text-[#111318] mt-1.5">
          Your payment was cancelled
        </h1>

        <p className="text-sm text-[#5A6070] mt-2 leading-relaxed max-w-md mx-auto">
          You cancelled the checkout before completion. If you notice a deduction, please check your payment status or contact support. Your selected items are still waiting whenever you&apos;re ready.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/checkout"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#111318] text-white text-sm font-bold hover:opacity-90 transition"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Return to Checkout</span>
          </Link>

          <Link
            href="/explore"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white border border-[#E3DFD7] text-[#111318] text-sm font-semibold hover:border-[#111318] transition"
          >
            <span>Continue Browsing</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}

