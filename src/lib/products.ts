import type { ProductItem } from "@/components/products/ProductCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface ProductApiItem {
  _id: string;
  name: string;
  regularPrice: number;
  discountPrice?: number;
  thumbnail?: {
    url?: string;
  };
  categoryName?: string;
  averageRating?: number;
  sellerName?: string;
}

interface ProductApiResponse {
  products: ProductApiItem[];
  pagination: {
    totalPages: number;
  };
}

export async function getAllProducts(): Promise<ProductItem[]> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const firstResponse = await fetch(`${API_URL}/api/products?page=1&limit=50`, {
    cache: "no-store",
  });

  if (!firstResponse.ok) {
    throw new Error("Failed to fetch products.");
  }

  const firstData: ProductApiResponse = await firstResponse.json();

  const remainingPages = Array.from(
    { length: Math.max(0, firstData.pagination.totalPages - 1) },
    (_, index) => index + 2,
  );

  const remainingResponses = await Promise.all(
    remainingPages.map(async (page) => {
      const response = await fetch(
        `${API_URL}/api/products?page=${page}&limit=50`,
        { cache: "no-store" },
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch products from page ${page}.`);
      }

      return (await response.json()) as ProductApiResponse;
    }),
  );

  const allProducts = [
    ...firstData.products,
    ...remainingResponses.flatMap((data) => data.products),
  ];

  return allProducts.map((product) => ({
    _id: product._id,
    name: product.name,
    thumbnail: product.thumbnail?.url ?? "",
    category: product.categoryName ?? "Uncategorized",
    price: product.regularPrice,
    discountPrice: product.discountPrice,
    rating: product.averageRating ?? 0,
    sellerName: product.sellerName ?? "Unknown seller",
  }));
}

export async function getFeaturedProducts(): Promise<ProductItem[]> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/home/featured-products`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch featured products.");
  }

  const data: ProductApiResponse = await response.json();

  return data.products.map((product) => ({
    _id: product._id,
    name: product.name,
    thumbnail: product.thumbnail?.url ?? "",
    category: product.categoryName ?? "Uncategorized",
    price: product.regularPrice,
    discountPrice: product.discountPrice,
    rating: product.averageRating ?? 0,
    sellerName: product.sellerName ?? "Unknown seller",
  }));
}

export async function getTrendingProducts(): Promise<ProductItem[]> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/home/trending-products`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch trending products.");
  }

  const data: ProductApiResponse = await response.json();

  return data.products.map((product) => ({
    _id: product._id,
    name: product.name,
    thumbnail: product.thumbnail?.url ?? "",
    category: product.categoryName ?? "Uncategorized",
    price: product.regularPrice,
    discountPrice: product.discountPrice,
    rating: product.averageRating ?? 0,
    sellerName: product.sellerName ?? "Unknown seller",
  }));
}

export interface CreatorItem {
  _id: string;
  name: string;
  image?: string;
  productCount: number;
  verified?: boolean;
}

interface CreatorApiResponse {
  creators: {
    _id: string;
    displayName: string;
    totalProducts: number;
  }[];
}

export async function getFeaturedCreators(): Promise<CreatorItem[]> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/home/featured-creators`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch featured creators.");
  }

  const data: CreatorApiResponse = await response.json();

  return data.creators.map((creator) => ({
    _id: creator._id,
    name: creator.displayName,
    productCount: creator.totalProducts,
  }));
}

export interface ReviewItem {
  _id: string;
  reviewerName: string;
  productName: string;
  rating: number;
  comment: string;
}

interface ReviewApiResponse {
  reviews: ReviewItem[];
}

export async function getCustomerReviews(): Promise<ReviewItem[]> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/home/customer-reviews`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch customer reviews.");
  }

  const data: ReviewApiResponse = await response.json();

  return data.reviews;
}