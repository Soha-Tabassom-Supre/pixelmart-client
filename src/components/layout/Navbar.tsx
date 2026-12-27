"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ShoppingCart, Sparkles, LogOut } from "lucide-react";

export interface NavbarUser {
  id: string;
  name: string;
  email: string;
  role: "buyer" | "seller" | "admin";
  image?: string;
}

interface NavbarProps {
  user?: NavbarUser | null;
  cartCount?: number;
  onOpenCart?: () => void;
  onOpenAI?: () => void;
  onLogout?: () => Promise<void> | void;
}

export default function Navbar({
  user = null,
  cartCount = 0,
  onOpenCart,
  onOpenAI,
  onLogout,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/buyer";

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Explore", href: "/explore" },
    { label: "Sell", href: "/?apply=true#become-seller" },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const handleLogoutClick = async () => {
    setMobileOpen(false);
    if (onLogout) {
      await onLogout();
    } else {
      router.push("/login");
    }
  };

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pointer-events-none">
      <div className="pointer-events-auto max-w-7xl mx-auto h-14 px-3.5 sm:px-5 rounded-2xl bg-white/85 backdrop-blur-md border border-[#E3DFD7]/80 shadow-[0_12px_32px_-16px_rgba(17,19,24,0.18)] flex items-center justify-between gap-3">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 font-extrabold text-lg tracking-tight shrink-0 text-[#111318]"
        >
          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#F97316] to-[#1D4ED8] text-white grid place-items-center text-xs font-mono shadow-sm">
            P
          </span>
          <span>
            Pixel<span className="text-[#1D4ED8]">Mart</span>
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-1 bg-[#F7F5F0]/90 border border-[#E3DFD7]/70 p-1 rounded-full"
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-1.5 rounded-full text-xs transition ${
                  active
                    ? "bg-white text-[#111318] font-semibold shadow-sm"
                    : "text-[#5A6070] font-medium hover:text-[#111318]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {user && (
            <Link
              href={dashboardHref}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                pathname.startsWith("/dashboard")
                  ? "bg-white text-[#1D4ED8] shadow-sm"
                  : "text-[#1D4ED8] hover:bg-white/70"
              }`}
            >
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Dashboard
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAI}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#1D4ED8]/10 to-[#F97316]/10 border border-[#1D4ED8]/20 text-[#1D4ED8] font-mono text-[11px] font-bold hover:from-[#1D4ED8] hover:to-[#1D4ED8] hover:text-white transition"
            title="AI Product Curator"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative w-9 h-9 rounded-full bg-[#F7F5F0] border border-[#E3DFD7] grid place-items-center text-[#111318] hover:border-[#111318] transition"
            aria-label="Open Cart"
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F97316] text-white font-mono text-[10px] font-bold grid place-items-center border-2 border-white">
                {cartCount}
              </span>
            )}
          </button>

          {!user ? (
            <div className="hidden sm:flex items-center gap-1.5 pl-1 border-l border-[#E3DFD7]">
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-full text-xs font-semibold text-[#111318] hover:bg-[#F7F5F0] transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-3.5 py-1.5 rounded-full bg-[#F97316] text-white text-xs font-bold hover:opacity-95 transition"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#E3DFD7]">
              <Link
                href={dashboardHref}
                className="flex items-center gap-2 text-xs font-semibold text-[#111318]"
                title={user.name}
              >
                <img
                  src={
                    user.image ||
                    `https://placehold.co/64x64/1D4ED8/FFFFFF?text=${encodeURIComponent(
                      user.name.slice(0, 2).toUpperCase(),
                    )}`
                  }
                  alt={user.name}
                  className="w-7 h-7 rounded-full object-cover border border-[#E3DFD7]"
                />
              </Link>
              <button
                type="button"
                onClick={handleLogoutClick}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#E3DFD7] text-xs font-semibold text-[#F97316] hover:border-[#F97316] transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-9 h-9 rounded-full bg-[#F7F5F0] border border-[#E3DFD7] grid place-items-center text-[#111318]"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="pointer-events-auto md:hidden mt-2 max-w-7xl mx-auto rounded-2xl border border-[#E3DFD7] bg-white shadow-lg px-4 py-3 flex flex-col gap-1.5">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`px-3 py-2 rounded-xl text-sm transition ${
                isActive(item.href)
                  ? "bg-[#F7F5F0] font-bold text-[#111318]"
                  : "font-medium text-[#5A6070] hover:bg-[#F7F5F0]"
              }`}
            >
              {item.label}
            </Link>
          ))}

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAI?.();
            }}
            className="text-left px-3 py-2 rounded-xl text-sm font-semibold text-[#1D4ED8] hover:bg-[#F7F5F0] inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            AI Product Curator
          </button>

          {user ? (
            <>
              <Link
                href={dashboardHref}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-xl text-sm font-semibold text-[#1D4ED8] hover:bg-[#F7F5F0]"
              >
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}{" "}
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogoutClick}
                className="text-left px-3 py-2 rounded-xl text-sm font-semibold text-[#F97316] hover:bg-[#F7F5F0]"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2 mt-1 border-t border-[#E3DFD7]">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="text-center py-2 rounded-xl bg-[#F7F5F0] text-xs font-bold text-[#111318]"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="text-center py-2 rounded-xl bg-[#F97316] text-xs font-bold text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
