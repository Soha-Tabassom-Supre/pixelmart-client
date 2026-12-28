
'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { XCircle, RotateCcw, ArrowLeft, ShieldAlert } from 'lucide-react';

function PaymentFailedContent() {
  const searchParams = useSearchParams();
  const reason =
    searchParams.get('reason') ||
    'The payment gateway declined or could not complete your transaction.';

  return (
    <main className="bg-[#F7F5F0] min-h-[calc(100vh-80px)] py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-xl bg-white border border-[#E3DFD7] rounded-3xl p-8 sm:p-10 text-center shadow-[0_24px_56px_-28px_rgba(17,19,24,0.18)]">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F97316]/10 border border-[#F97316]/25 grid place-items-center text-[#F97316] mb-6">
          <XCircle className="w-8 h-8" />
        </div>

        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#F97316]">
          Payment Unsuccessful
        </span>

        <h1 className="text-3xl font-extrabold tracking-tight text-[#111318] mt-1.5">
          We couldn&apos;t process your payment
        </h1>

        <p className="text-sm text-[#5A6070] mt-2 leading-relaxed max-w-md mx-auto">
          {reason} Please check your payment status before trying again.
        </p>

        <div className="mt-7 rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-5 text-left space-y-2 text-xs text-[#5A6070]">
          <div className="flex items-center gap-2 font-bold text-[#111318] text-sm mb-1">
            <ShieldAlert className="w-4 h-4 text-[#F97316]" />
            Quick things to check
          </div>
          <p>• Confirm your payment details are correct.</p>
          <p>• Ensure online transactions are enabled for your payment method.</p>
          <p>• Check your buyer dashboard to confirm the order status.</p>
          <p>• Contact support if money was deducted but the order remains unpaid.</p>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/checkout"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F97316] text-white text-sm font-bold hover:opacity-95 transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Payment Again</span>
          </Link>

          <Link
            href="/explore"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white border border-[#E3DFD7] text-[#111318] text-sm font-semibold hover:border-[#111318] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Explore</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentFailedPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center font-mono text-xs text-[#5A6070]">
          Loading status...
        </div>
      }
    >
      <PaymentFailedContent />
    </Suspense>
  );
}

