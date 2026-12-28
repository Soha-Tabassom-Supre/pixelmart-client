"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("Route error boundary caught:", error);
  }, [error]);

  return (
    <main className="bg-[#F7F5F0] min-h-[calc(100vh-80px)] py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-xl bg-white border border-[#E3DFD7] rounded-3xl p-8 sm:p-10 text-center shadow-[0_24px_56px_-28px_rgba(17,19,24,0.18)]">
        {/* Icon Badge */}
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F97316]/10 border border-[#F97316]/25 grid place-items-center text-[#F97316] mb-6">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#F97316]">
          Something Went Wrong
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#111318] mt-1.5">
          Unable to load this page
        </h1>
        <p className="text-sm text-[#5A6070] mt-2 leading-relaxed max-w-md mx-auto">
          An unexpected error occurred while rendering this section. You can try
          again or return to the homepage.
        </p>

        {error?.digest && (
          <p className="mt-4 font-mono text-[11px] text-[#5A6070] bg-[#F7F5F0] border border-[#E3DFD7] rounded-xl px-3 py-2 inline-block">
            Reference ID:{" "}
            <strong className="text-[#111318]">{error.digest}</strong>
          </p>
        )}

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F97316] text-white text-sm font-bold hover:opacity-95 transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white border border-[#E3DFD7] text-[#111318] text-sm font-semibold hover:border-[#111318] transition"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
