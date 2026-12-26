import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import RevealSection from "@/components/home/RevealSection";

export interface CreatorItem {
  _id: string;
  name: string;
  image?: string;
  productCount: number;
  verified?: boolean;
}

interface FeaturedCreatorsSectionProps {
  creators: CreatorItem[];
}

export default function FeaturedCreatorsSection({
  creators,
}: FeaturedCreatorsSectionProps) {
  return (
    <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#1D4ED8]">
          Featured Creators
        </span>
        <h2 className="text-3xl font-extrabold tracking-tight mt-1 text-[#111318]">
          Independent studios
        </h2>
      </div>

      {creators.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {creators.map((creator) => (
            <Link
              key={creator._id}
              href={`/explore?search=${encodeURIComponent(creator.name)}`}
              className="bg-white border border-[#E3DFD7] rounded-2xl p-6 text-center hover:shadow-md hover:border-[#CFC9BE] transition"
            >
              <img
                src={
                  creator.image ||
                  `https://placehold.co/96x96/1D4ED8/FFFFFF?text=${encodeURIComponent(
                    creator.name.slice(0, 2).toUpperCase(),
                  )}`
                }
                alt={creator.name}
                className="w-14 h-14 mx-auto rounded-full object-cover mb-3 border border-[#E3DFD7]"
              />
              <h3 className="font-bold text-[#111318] inline-flex items-center justify-center gap-1">
                <span>{creator.name}</span>
                {creator.verified !== false && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E]" />
                )}
              </h3>
              <p className="text-xs text-[#5A6070] mt-1">
                {creator.productCount} published{" "}
                {creator.productCount === 1 ? "asset" : "assets"}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E3DFD7] rounded-2xl p-10 text-center text-sm text-[#5A6070]">
          Featured creators will appear here soon.
        </div>
      )}
    </RevealSection>
  );
}
