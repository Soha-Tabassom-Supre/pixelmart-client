"use client";

import { useState, useEffect, Suspense, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Star,
  Heart,
  ShoppingCart,
  FileCode2,
  HardDrive,
  Calendar,
  ArrowLeft,
  Send,
} from "lucide-react";
import ProductCard, {
  type ProductItem,
} from "@/components/products/ProductCard";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface ProductApiItem {
  _id: string;
  name: string;
  description?: string;
  shortDescription?: string;
  regularPrice: number;
  discountPrice?: number;
  thumbnail?: {
    url?: string;
  } | null;
  previewImages?: {
    url?: string;
  }[];
  tags?: string[];
  categoryName?: string;
  sellerName?: string;
  averageRating?: number;
  totalReviews?: number;
  updatedAt?: string;
}

interface ProductDetail extends ProductItem {
  description?: string;
  shortDescription?: string;
  gallery: string[];
  tags: string[];
  updatedAt?: string;
  totalReviews: number;
}

interface ReviewItem {
  _id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ReviewApiItem {
  _id?: string;
  reviewerName?: string;
  buyerName?: string;
  user?: {
    name?: string;
  };
  rating: number;
  comment: string;
  createdAt: string;
}

function mapProduct(product: ProductApiItem): ProductDetail {
  const thumbnail = product.thumbnail?.url ?? "";

  const gallery = [
    thumbnail,
    ...(product.previewImages ?? [])
      .map((image) => image.url)
      .filter((url): url is string => Boolean(url)),
  ].filter(Boolean);

  return {
    _id: product._id,
    name: product.name,
    thumbnail,
    category: product.categoryName ?? "Uncategorized",
    price: product.regularPrice,
    discountPrice: product.discountPrice,
    rating: product.averageRating ?? 0,
    sellerName: product.sellerName ?? "Unknown seller",
    description: product.description,
    shortDescription: product.shortDescription,
    gallery,
    tags: product.tags ?? [],
    updatedAt: product.updatedAt,
    totalReviews: product.totalReviews ?? 0,
  };
}

function mapReview(review: ReviewApiItem, index: number): ReviewItem {
  return {
    _id: review._id ?? `review-${index}`,
    reviewerName:
      review.reviewerName ?? review.buyerName ?? review.user?.name ?? "Buyer",
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
  };
}

function ProductDetailsContent() {
  const params = useParams<{ id: string }>();
  const productId = params?.id;

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [related, setRelated] = useState<ProductItem[]>([]);
  const [activeImage, setActiveImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [wishlisted, setWishlisted] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartFeedback, setCartFeedback] = useState<string | null>(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) return;

    let cancelled = false;

    async function loadData() {
      setLoading(true);

      try {
        const [prodRes, revRes, relRes] = await Promise.all([
          fetch(`${API_URL}/api/products/${productId}`),
          fetch(`${API_URL}/api/reviews?productId=${productId}`),
          fetch(`${API_URL}/api/products?limit=4`),
        ]);

        if (!prodRes.ok) {
          if (!cancelled) setProduct(null);
          return;
        }

        const prodJson = await prodRes.json();
        const productData =
          prodJson.product ??
          prodJson.data?.product ??
          prodJson.data ??
          prodJson;

        const mappedProduct = mapProduct(productData as ProductApiItem);

        if (!cancelled) {
          setProduct(mappedProduct);
          setActiveImage(mappedProduct.gallery[0] ?? "");
        }

        if (revRes.ok) {
          const revJson = await revRes.json();
          const reviewData =
            revJson.reviews ?? revJson.data?.reviews ?? revJson.data ?? [];

          if (!cancelled && Array.isArray(reviewData)) {
            setReviews(reviewData.map(mapReview));
          }
        }

        if (relRes.ok) {
          const relJson = await relRes.json();
          const productList =
            relJson.products ?? relJson.data?.products ?? relJson.data ?? [];

          if (!cancelled && Array.isArray(productList)) {
            setRelated(
              productList
                .filter((item: ProductApiItem) => item._id !== productId)
                .slice(0, 3)
                .map((item: ProductApiItem) => {
                  const mapped = mapProduct(item);

                  return {
                    _id: mapped._id,
                    name: mapped.name,
                    thumbnail: mapped.thumbnail,
                    category: mapped.category,
                    price: mapped.price,
                    discountPrice: mapped.discountPrice,
                    rating: mapped.rating,
                    sellerName: mapped.sellerName,
                  };
                }),
            );
          }
        }
      } catch (error) {
        console.error("Failed to load product details:", error);
        if (!cancelled) setProduct(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [productId]);

  const handleAddToCart = async () => {
    if (!productId) return;

    setAddingToCart(true);
    setCartFeedback(null);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        setCartFeedback(
          "Please sign in as a Buyer to add products to your cart.",
        );
        return;
      }

      const response = await fetch(`${API_URL}/api/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId,
          quantity: 1,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ?? "Could not add this product to your cart.",
        );
      }

      setCartFeedback("Added to cart successfully.");
      window.dispatchEvent(new Event("pixelmart-cart-updated"));
    } catch (error) {
      setCartFeedback(
        error instanceof Error
          ? error.message
          : "Could not add this product to your cart.",
      );
    } finally {
      setAddingToCart(false);
    }
  };

  const handleReviewSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!comment.trim() || !productId) return;

    setSubmitting(true);
    setReviewFeedback(null);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        setReviewFeedback(
          "Please sign in as a Buyer who purchased this item to submit a review.",
        );
        return;
      }

      const response = await fetch(`${API_URL}/api/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId,
          rating,
          comment: comment.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ?? "You must purchase this product before reviewing it.",
        );
      }

      const returnedReview = data.review ?? data.data?.review ?? data.data;

      const newReview: ReviewItem = {
        _id: returnedReview?._id ?? String(Date.now()),
        reviewerName:
          returnedReview?.reviewerName ?? returnedReview?.buyerName ?? "You",
        rating: returnedReview?.rating ?? rating,
        comment: returnedReview?.comment ?? comment.trim(),
        createdAt: returnedReview?.createdAt ?? new Date().toISOString(),
      };

      setReviews((previous) => [newReview, ...previous]);
      setComment("");
      setRating(5);
      setReviewFeedback("Review published! Thank you for your feedback.");
    } catch (error) {
      setReviewFeedback(
        error instanceof Error
          ? error.message
          : "Could not submit review right now. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="bg-[#F7F5F0] min-h-screen py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 animate-pulse space-y-6">
          <div className="h-4 w-48 bg-[#E3DFD7] rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 h-96 bg-white rounded-3xl border border-[#E3DFD7]" />
            <div className="lg:col-span-5 h-80 bg-white rounded-3xl border border-[#E3DFD7]" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="bg-[#F7F5F0] min-h-screen py-20 px-4">
        <div className="max-w-lg mx-auto bg-white border border-[#E3DFD7] rounded-3xl p-10 text-center">
          <h1 className="text-2xl font-extrabold text-[#111318]">
            Product not found
          </h1>
          <p className="text-sm text-[#5A6070] mt-2 mb-6">
            This digital asset may have been removed or is pending approval.
          </p>
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111318] text-white text-xs font-bold hover:opacity-90 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Explore
          </Link>
        </div>
      </main>
    );
  }

  const gallery = product.gallery.length
    ? product.gallery
    : [product.thumbnail].filter(Boolean);

  const discountPct = product.discountPrice
    ? Math.round((1 - product.discountPrice / product.price) * 100)
    : 0;

  const formattedDate = product.updatedAt
    ? new Date(product.updatedAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : "Not available";

  return (
    <main className="bg-[#F7F5F0] min-h-screen py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 font-mono text-xs text-[#5A6070] mb-6"
        >
          <Link href="/" className="hover:text-[#111318] transition">
            Home
          </Link>
          <span>/</span>
          <Link href="/explore" className="hover:text-[#111318] transition">
            Explore
          </Link>
          <span>/</span>
          <span className="text-[#111318] font-semibold truncate">
            {product.name}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-[#E3DFD7] rounded-3xl overflow-hidden shadow-sm">
              <div className="aspect-[16/10] w-full bg-[#F7F5F0] overflow-hidden">
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full grid place-items-center text-[#5A6070]">
                    No preview available
                  </div>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="flex items-center gap-3 p-4 border-t border-[#E3DFD7] overflow-x-auto">
                  {gallery.map((imageUrl, index) => (
                    <button
                      key={`${imageUrl}-${index}`}
                      type="button"
                      onClick={() => setActiveImage(imageUrl)}
                      className={`w-20 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                        activeImage === imageUrl
                          ? "border-[#1D4ED8]"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={imageUrl}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <section className="bg-white border border-[#E3DFD7] rounded-3xl p-6 sm:p-8">
              <h2 className="text-xl font-extrabold text-[#111318] mb-3">
                Overview &amp; What&apos;s Included
              </h2>
              <p className="text-sm text-[#5A6070] leading-relaxed mb-5">
                {product.description ||
                  product.shortDescription ||
                  "No product description is available."}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                <div className="flex items-center gap-2.5 rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] px-4 py-3">
                  <FileCode2 className="w-4 h-4 text-[#1D4ED8]" />
                  <div>
                    <div className="font-mono text-[10px] text-[#5A6070] uppercase">
                      Format
                    </div>
                    <div className="text-xs font-bold text-[#111318]">
                      Digital asset
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] px-4 py-3">
                  <HardDrive className="w-4 h-4 text-[#0F766E]" />
                  <div>
                    <div className="font-mono text-[10px] text-[#5A6070] uppercase">
                      File Size
                    </div>
                    <div className="text-xs font-bold text-[#111318]">
                      Secure download
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] px-4 py-3">
                  <Calendar className="w-4 h-4 text-[#F97316]" />
                  <div>
                    <div className="font-mono text-[10px] text-[#5A6070] uppercase">
                      Updated
                    </div>
                    <div className="text-xs font-bold text-[#111318]">
                      {formattedDate}
                    </div>
                  </div>
                </div>
              </div>

              {product.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-[#F7F5F0] border border-[#E3DFD7] font-mono text-xs font-semibold text-[#111318]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white border border-[#E3DFD7] rounded-3xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <h2 className="text-xl font-extrabold text-[#111318]">
                  Customer Reviews ({reviews.length})
                </h2>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#D97706]">
                  <Star className="w-4 h-4 fill-current" />
                  {product.rating.toFixed(1)} average
                </span>
              </div>

              <div className="space-y-4 mb-6">
                {reviews.length > 0 ? (
                  reviews.map((review) => (
                    <div
                      key={review._id}
                      className="rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-4"
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <strong className="text-[#111318]">
                          {review.reviewerName}
                        </strong>
                        <span className="font-mono text-[#5A6070]">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-0.5 text-[#D97706] mb-1.5">
                        {Array.from({
                          length: Math.max(1, Math.min(5, review.rating)),
                        }).map((_, index) => (
                          <Star
                            key={index}
                            className="w-3.5 h-3.5 fill-current"
                          />
                        ))}
                      </div>

                      <p className="text-sm text-[#111318] leading-relaxed">
                        {review.comment}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[#5A6070]">
                    No reviews yet. Be the first verified buyer to review this
                    asset.
                  </p>
                )}
              </div>

              <form
                onSubmit={handleReviewSubmit}
                className="border-t border-[#E3DFD7] pt-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="review-comment"
                    className="font-bold text-sm text-[#111318]"
                  >
                    Write a Verified Review
                  </label>

                  <select
                    value={rating}
                    onChange={(event) => setRating(Number(event.target.value))}
                    aria-label="Star rating"
                    className="px-2.5 py-1 rounded-lg border border-[#E3DFD7] bg-[#F7F5F0] font-mono text-xs font-bold"
                  >
                    <option value={5}>5 ★</option>
                    <option value={4}>4 ★</option>
                    <option value={3}>3 ★</option>
                    <option value={2}>2 ★</option>
                    <option value={1}>1 ★</option>
                  </select>
                </div>

                <textarea
                  id="review-comment"
                  rows={3}
                  required
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Share how this asset helped your project..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318] focus:bg-white transition"
                />

                {reviewFeedback && (
                  <p className="text-xs font-semibold text-[#1D4ED8]">
                    {reviewFeedback}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111318] text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </section>
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6 sm:p-7 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-1 rounded-full bg-[#1D4ED8]/10 text-[#1D4ED8] font-mono text-[10.5px] font-bold uppercase">
                  {product.category}
                </span>

                {discountPct > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-[#F97316] text-white font-mono text-[10.5px] font-bold">
                    Save {discountPct}%
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111318] leading-tight">
                {product.name}
              </h1>

              <div className="flex items-center gap-3 mt-2 text-xs font-mono text-[#5A6070]">
                <span className="inline-flex items-center gap-1 text-[#D97706] font-bold">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {product.rating.toFixed(1)}
                </span>
                <span>·</span>
                <span>{product.totalReviews} reviews</span>
              </div>

              <div className="flex items-baseline gap-2.5 my-6 pb-5 border-b border-[#E3DFD7]">
                <span className="font-mono text-4xl font-extrabold text-[#111318]">
                  ${product.discountPrice ?? product.price}
                </span>

                {product.discountPrice !== undefined &&
                  product.discountPrice < product.price && (
                    <span className="font-mono text-base text-[#5A6070] line-through">
                      ${product.price}
                    </span>
                  )}
              </div>

              <div className="flex flex-col gap-2.5 mb-5">
                <Link
                  href={`/checkout?product=${product._id}`}
                  className="w-full py-3 rounded-full bg-[#F97316] text-white text-sm font-bold text-center hover:opacity-95 transition"
                >
                  Buy Now
                </Link>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={addingToCart}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[#111318] text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 transition"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    {addingToCart ? "Adding..." : "Add to Cart"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setWishlisted((previous) => !previous)}
                    className={`inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full border text-xs font-semibold transition ${
                      wishlisted
                        ? "bg-[#F97316]/10 border-[#F97316] text-[#F97316]"
                        : "bg-white border-[#E3DFD7] text-[#111318] hover:border-[#111318]"
                    }`}
                  >
                    <Heart
                      className="w-3.5 h-3.5"
                      fill={wishlisted ? "currentColor" : "none"}
                    />
                    {wishlisted ? "Saved" : "Wishlist"}
                  </button>
                </div>

                {cartFeedback && (
                  <p className="text-xs font-semibold text-[#1D4ED8]">
                    {cartFeedback}
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-mono text-[10px] text-[#5A6070] uppercase">
                    Creator
                  </div>
                  <div className="font-bold text-sm text-[#111318]">
                    {product.sellerName}
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-white border border-[#E3DFD7] font-mono text-[10px] font-semibold text-[#5A6070]">
                  Updated {formattedDate}
                </span>
              </div>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#111318] mb-6">
              More curated assets
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center">
          Loading product details...
        </div>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}
