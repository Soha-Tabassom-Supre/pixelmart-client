import { Star } from "lucide-react";
import RevealSection from "@/components/home/RevealSection";

export interface ReviewItem {
  _id: string;
  reviewerName: string;
  productName: string;
  rating: number;
  comment: string;
}

interface CustomerReviewsSectionProps {
  reviews: ReviewItem[];
}


export default function CustomerReviewsSection({
  reviews,
}: CustomerReviewsSectionProps) {
  return (
    <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#F97316]">
          Customer Reviews
        </span>
        <h2 className="text-3xl font-extrabold tracking-tight mt-1 text-[#111318]">
          Trusted by builders
        </h2>
      </div>

      {reviews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reviews.map((review) => (
            <div
              key={review._id}
              className="bg-white border border-[#E3DFD7] rounded-2xl p-6"
            >
              <div className="flex items-center gap-0.5 text-[#D97706] mb-3">
                {Array.from({
                  length: Math.max(1, Math.min(5, review.rating)),
                }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-[#111318] leading-relaxed mb-4">
                “{review.comment}”
              </p>
              <div className="flex items-center justify-between gap-2 text-xs text-[#5A6070]">
                <strong className="text-[#111318]">
                  {review.reviewerName}
                </strong>
                <span>{review.productName}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E3DFD7] rounded-2xl p-10 text-center text-sm text-[#5A6070]">
          Customer reviews will appear here once buyers rate purchased products.
        </div>
      )}
    </RevealSection>
  );
}
