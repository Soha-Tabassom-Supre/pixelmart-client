import { Suspense } from "react";
import Hero3DShowcase from "@/components/home/Hero3DShowcase";
import FeaturedProductsSection from "@/components/home/FeaturedProductsSection";
import { getAllProducts, getFeaturedProducts } from "@/lib/products";
import TrendingProductsSection from "@/components/home/TrendingProductsSection";
import { getTrendingProducts } from "@/lib/products";
import WhyPixelMartSection from "@/components/home/WhyPixelMartSection";
import FeaturedCreatorsSection from "@/components/home/FeaturedCreatorsSection";
import { getFeaturedCreators } from "@/lib/products";
async function HomeContent() {
  const [products, featuredProducts, trendingProducts, creators] =
    await Promise.all([
      getAllProducts(),
      getFeaturedProducts(),
      getTrendingProducts(),
      getFeaturedCreators(),
    ]);

  return (
    <>
      <Hero3DShowcase products={products} />
      <FeaturedProductsSection products={featuredProducts} />
      <TrendingProductsSection products={trendingProducts} />
      <WhyPixelMartSection />
      <FeaturedCreatorsSection creators={creators} />
    </>
  );
}

export default function Home() {
  return (
    <main className="flex-1">
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-14">
            <div className="h-[390px] sm:h-[460px] rounded-[28px] border border-[#E3DFD7] bg-white/60 animate-pulse" />
          </div>
        }
      >
        <HomeContent />
      </Suspense>
    </main>
  );
}
