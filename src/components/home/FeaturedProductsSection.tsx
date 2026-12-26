import Link from "next/link";
import ProductCard, {
  type ProductItem,
} from "@/components/products/ProductCard";
import RevealSection from "@/components/home/RevealSection";
interface FeaturedProductsSectionProps {
  products: ProductItem[];
}


export default function FeaturedProductsSection({
  products,
}: FeaturedProductsSectionProps) {
  return (
    <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#F97316]">
            Featured Products
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight mt-1 text-[#111318]">
            Handpicked this week
          </h2>
        </div>
        <Link
          href="/explore"
          className="px-4 py-2 rounded-full bg-white border border-[#E3DFD7] text-sm font-semibold text-[#111318] hover:border-[#111318] transition"
        >
          View All Products →
        </Link>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E3DFD7] rounded-2xl p-10 text-center text-sm text-[#5A6070]">
          No featured products available right now.
        </div>
      )}
    </RevealSection>
  );
}