import Link from "next/link";
import { Compass, Home, Search } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="bg-[#F7F5F0] min-h-[calc(100vh-80px)] py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-xl bg-white border border-[#E3DFD7] rounded-3xl p-8 sm:p-10 text-center shadow-[0_24px_56px_-28px_rgba(17,19,24,0.18)]">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#1D4ED8]/10 border border-[#1D4ED8]/20 grid place-items-center text-[#1D4ED8] mb-6">
          <Compass className="w-8 h-8" />
        </div>

        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#1D4ED8]">
          Error 404
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111318] mt-1.5">
          Page not found
        </h1>
        <p className="text-sm text-[#5A6070] mt-2 leading-relaxed max-w-md mx-auto">
          The page or digital asset you&apos;re looking for doesn&apos;t exist,
          was moved, or is no longer available on PixelMart.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#111318] text-white text-sm font-bold hover:opacity-90 transition"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/explore"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white border border-[#E3DFD7] text-[#111318] text-sm font-semibold hover:border-[#111318] transition"
          >
            <Search className="w-4 h-4" />
            <span>Explore Products</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
