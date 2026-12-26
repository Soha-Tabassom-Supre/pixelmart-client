import RevealSection from "@/components/home/RevealSection";

const STEPS = [
  {
    number: "01",
    title: "Discover & Preview",
    description:
      "Explore digital products and filter by category, file type, or search for your perfect asset.",
    accent: "text-[#1D4ED8]",
  },
  {
    number: "02",
    title: "Verified Checkout",
    description:
      "Complete your purchase securely through SSLCommerz payment processing.",
    accent: "text-[#F97316]",
  },
  {
    number: "03",
    title: "Instant Download",
    description:
      "Access your purchased digital products through private download links in your Buyer Dashboard.",
    accent: "text-[#0F766E]",
  },
];

export default function HowItWorksSection() {
  return (
    <RevealSection className="bg-white border-y border-[#E3DFD7] py-14 my-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#0F766E]">
            How It Works
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight mt-1 text-[#111318]">
            From discovery to launch in minutes
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-6"
            >
              <span className={`font-mono text-xs font-bold ${step.accent}`}>
                {step.number}
              </span>
              <h3 className="font-bold text-lg text-[#111318] mt-2 mb-1">
                {step.title}
              </h3>
              <p className="text-sm text-[#5A6070] leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}
