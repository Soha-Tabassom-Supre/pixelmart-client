"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

interface HeroSearchFormProps {
  initialQuery?: string;
  placeholder?: string;
  className?: string;
}

export default function HeroSearchForm({
  initialQuery = "",
  placeholder = "Search templates, creator, Figma, 3D...",
  className = "",
}: HeroSearchFormProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const trimmed = query.trim();

    router.push(
      trimmed ? `/explore?search=${encodeURIComponent(trimmed)}` : "/explore",
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex items-center gap-2 bg-white border border-[#E3DFD7] p-1.5 rounded-2xl shadow-sm max-w-md focus-within:border-[#111318] transition ${className}`}
    >
      <Search className="w-4 h-4 text-[#5A6070] ml-2.5 shrink-0" />

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        aria-label="Search digital products"
        className="flex-1 px-1.5 py-2 text-sm outline-none bg-transparent text-[#111318] placeholder:text-[#5A6070]/80"
      />

      <button
        type="submit"
        className="px-5 py-2.5 rounded-xl bg-[#F97316] text-white text-sm font-bold hover:opacity-95 transition shrink-0"
      >
        Explore
      </button>
    </form>
  );
}
