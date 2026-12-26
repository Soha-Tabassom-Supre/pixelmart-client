import { ShieldCheck, Zap, Gem, Sparkles } from "lucide-react";
import RevealSection from "@/components/home/RevealSection";

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Secure Checkout",
    description:
      "Secure SSLCommerz payment processing with backend verification.",
    colorClass: "text-[#1D4ED8]",
  },
  {
    icon: Zap,
    title: "Instant Downloads",
    description:
      "Private storage links unlocked right after payment confirmation.",
    colorClass: "text-[#F97316]",
  },
  {
    icon: Gem,
    title: "90% Creator Payout",
    description:
      "Transparent 10% platform fee on every verified marketplace sale.",
    colorClass: "text-[#0F766E]",
  },
  {
    icon: Sparkles,
    title: "AI Discovery",
    description:
      "Discover digital assets across different creative categories.",
    colorClass: "text-[#1D4ED8]",
  },
];


export default function WhyPixelMartSection() {
  return (
    <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white border border-[#E3DFD7] rounded-3xl p-8 sm:p-10">
        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#0F766E]">
          Why PixelMart
        </span>
        <h2 className="text-3xl font-extrabold tracking-tight mt-1 mb-8 text-[#111318]">
          Built for creators and teams
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {BENEFITS.map(({ icon: Icon, title, description, colorClass }) => (
            <div key={title}>
              <Icon className={`w-7 h-7 mb-3 ${colorClass}`} />
              <h3 className="font-bold text-[#111318] mb-1">{title}</h3>
              <p className="text-sm text-[#5A6070] leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}
