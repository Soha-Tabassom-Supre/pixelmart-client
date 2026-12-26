interface HeroStatItem {
  value: string;
  label: string;
  colorClass?: string;
}

interface HeroStatsProps {
  items?: HeroStatItem[];
}

const DEFAULT_STATS: HeroStatItem[] = [
  { value: "2.4k+", label: "Assets", colorClass: "text-[#111318]" },
  { value: "90%", label: "Creator Split", colorClass: "text-[#0F766E]" },
  { value: "4.9★", label: "Avg Rating", colorClass: "text-[#1D4ED8]" },
];

export default function HeroStats({ items = DEFAULT_STATS }: HeroStatsProps) {
  return (
    <div className="grid grid-cols-3 gap-3 mt-7 max-w-md">
      {items.map((stat) => (
        <div
          key={stat.label}
          className="bg-white/85 border border-[#E3DFD7] rounded-2xl p-3"
        >
          <div
            className={`font-extrabold text-lg leading-tight ${
              stat.colorClass || "text-[#111318]"
            }`}
          >
            {stat.value}
          </div>

          <div className="font-mono text-[10px] text-[#5A6070] uppercase tracking-wide mt-0.5">
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
}
