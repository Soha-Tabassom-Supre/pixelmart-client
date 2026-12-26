import Link from "next/link";
import { Mail } from "lucide-react";

export default function Footer() {


  return (
    <footer className="bg-white border-t border-[#E3DFD7] mt-16 py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-[#E3DFD7]">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-extrabold text-xl tracking-tight text-[#111318] mb-3"
            >
              <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#F97316] to-[#1D4ED8] text-white grid place-items-center text-xs font-mono shadow-sm">
                P
              </span>
              <span>
                Pixel<span className="text-[#1D4ED8]">Mart</span>
              </span>
            </Link>

            <p className="text-sm text-[#5A6070] max-w-xs leading-relaxed">
              A curated multi-vendor marketplace for production-ready templates,
              UI kits, source code, and 3D creative assets.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-sm text-[#111318] mb-3">
              Marketplace
            </h4>
            <ul className="space-y-2 text-sm text-[#5A6070]">
              <li>
                <Link
                  href="/explore"
                  className="hover:text-[#111318] transition"
                >
                  Explore Products
                </Link>
              </li>
              <li>
                <Link
                  href="/#become-seller"
                  className="hover:text-[#111318] transition"
                >
                  Become a Seller
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm text-[#111318] mb-3">Legal</h4>
            <ul className="space-y-2 text-sm text-[#5A6070]">
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-[#111318] transition"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#111318] transition">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#111318] transition">
                  About PixelMart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm text-[#111318] mb-3">
              Contact &amp; Social
            </h4>

            <a
              href="mailto:hello@pixelmart.io"
              className="block text-sm text-[#5A6070] hover:text-[#111318] transition mb-3"
            >
              hello@pixelmart.io
            </a>

            <div className="flex items-center gap-2">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X (Twitter)"
                className="w-9 h-9 rounded-full border border-[#E3DFD7] grid place-items-center text-[#111318] hover:border-[#111318] transition"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="w-9 h-9 rounded-full border border-[#E3DFD7] grid place-items-center text-[#111318] hover:border-[#111318] transition"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.53v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.23.93.1-.72.39-1.21.71-1.49-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.56 0c2.12-1.44 3.05-1.14 3.05-1.14.61 1.54.23 2.68.11 2.96.72.78 1.15 1.77 1.15 2.99 0 4.29-2.61 5.23-5.1 5.51.4.35.76 1.03.76 2.08V22c0 .29.2.63.77.52A11.1 11.1 0 0 0 12 .9Z" />
                </svg>
              </a>

              <a
                href="mailto:hello@pixelmart.io"
                aria-label="Email PixelMart"
                className="w-9 h-9 rounded-full border border-[#E3DFD7] grid place-items-center text-[#111318] hover:border-[#111318] transition"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-[#5A6070]">
          <span>© 2026 PixelMart. All rights reserved.</span>
          <span>Built for creators. Made for everyone.</span>
        </div>
      </div>
    </footer>
  );
}
