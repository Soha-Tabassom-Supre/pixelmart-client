import Link from "next/link";
import { Star } from "lucide-react";

export interface ProductItem {
  _id: string;
  name: string;
  thumbnail: string;
  category: string;
  fileType?: string;
  price: number;
  discountPrice?: number;
  rating: number;
  sellerName: string;
}

interface ProductCardProps {
  product: ProductItem;
}

export default function ProductCard({ product }: ProductCardProps) {
  const displayPrice = product.discountPrice ?? product.price;

  return (
    <article className="group bg-white border border-[#E3DFD7] rounded-2xl overflow-hidden hover:-translate-y-1 hover:shadow-[0_18px_36px_-18px_rgba(17,19,24,0.2)] transition-all duration-300">
      <Link href={`/products/${product._id}`}>
        <div className="aspect-[16/10] bg-[#F7F5F0] overflow-hidden">
          {product.thumbnail ? (
            <img
              src={product.thumbnail}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full grid place-items-center text-[#5A6070]">
              No preview available
            </div>
          )}
        </div>
      </Link>

      <div className="p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="px-2.5 py-1 rounded-full bg-[#1D4ED8]/10 text-[#1D4ED8] font-mono text-[10px] font-bold">
            {product.category}
          </span>

          <span className="inline-flex items-center gap-1 text-[#D97706] text-xs font-bold">
            <Star className="w-3.5 h-3.5 fill-current" />
            {product.rating > 0 ? (
              <span className="inline-flex items-center gap-1 text-[#D97706] text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-current" />
                {product.rating.toFixed(1)}
              </span>
            ) : (
              <span className="text-xs font-medium text-[#5A6070]">
                No reviews yet
              </span>
            )}
          </span>
        </div>

        <Link href={`/products/${product._id}`}>
          <h3 className="text-base font-bold text-[#111318] truncate hover:text-[#1D4ED8] transition">
            {product.name}
          </h3>
        </Link>

        <p className="text-xs text-[#5A6070] mt-1">By {product.sellerName}</p>

        <Link
          href={`/products/${product._id}`}
          className="flex items-center justify-between mt-5 pt-4 border-t border-[#E3DFD7] group/details"
        >
          <div className="flex items-center gap-2">
            <span className="text-lg font-extrabold text-[#111318]">
              ৳{displayPrice}
            </span>
            {product.discountPrice !== undefined &&
              product.discountPrice < product.price && (
                <span className="text-sm text-[#5A6070] line-through">
                  ৳{product.price}
                </span>
              )}
          </div>

          <span className="text-xs font-semibold text-[#1D4ED8] group-hover/details:underline">
            View Details →
          </span>
        </Link>
      </div>
    </article>
  );
}
