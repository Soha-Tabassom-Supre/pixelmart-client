"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  LayoutDashboard,
  PlusCircle,
  Package,
  DollarSign,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type SellerTab = "overview" | "add" | "products" | "earnings";

interface SellerProduct {
  _id: string;
  name: string;
  categoryName?: string;
  regularPrice: number;
  discountPrice?: number;
  salesCount: number;
  status: "approved" | "pending" | "rejected" | "archived";
  averageRating?: number;
  reviewCount?: number;
}

interface SellerCategory {
  _id: string;
  name: string;
  slug: string;
}

interface SellerEarnings {
  totalOrders: number;
  totalItemsSold: number;
  grossSales: number;
  platformCommission: number;
  netEarnings: number;
  commissionRate: string;
  sellerEarningRate: string;
  currency: string;
}

const EMPTY_EARNINGS: SellerEarnings = {
  totalOrders: 0,
  totalItemsSold: 0,
  grossSales: 0,
  platformCommission: 0,
  netEarnings: 0,
  commissionRate: "10%",
  sellerEarningRate: "90%",
  currency: "BDT",
};

const formatBDT = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(amount || 0);

export default function SellerDashboardPage() {
  const [activeTab, setActiveTab] = useState<SellerTab>("overview");

  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [earnings, setEarnings] = useState<SellerEarnings>(EMPTY_EARNINGS);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("49");
  const [discountPrice, setDiscountPrice] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");

  const [categories, setCategories] = useState<SellerCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [previewFiles, setPreviewFiles] = useState<File[]>([]);
  const [digitalFile, setDigitalFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");


  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoryError("");

        const response = await fetch(`${API_URL}/api/categories`, {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load categories.");
        }

        if (!cancelled) {
          const activeCategories: SellerCategory[] = data.categories || [];

          setCategories(activeCategories);

          if (activeCategories.length > 0) {
            setCategory((current) => current || activeCategories[0]._id);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setCategoryError(
            err instanceof Error ? err.message : "Could not load categories.",
          );
        }
      } finally {
        if (!cancelled) {
          setCategoriesLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);


  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error("Authentication required. Please log in again.");
        }

        const headers = {
          Authorization: `Bearer ${tokenData.token}`,
        };

        const [productsResponse, earningsResponse] = await Promise.all([
          fetch(`${API_URL}/api/products/my-products`, {
            method: "GET",
            headers,
            cache: "no-store",
          }),
          fetch(`${API_URL}/api/seller/earnings`, {
            method: "GET",
            headers,
            cache: "no-store",
          }),
        ]);

        const productsData = await productsResponse.json();
        const earningsData = await earningsResponse.json();

        if (!productsResponse.ok) {
          throw new Error(
            productsData.message || "Could not load your products.",
          );
        }

        if (!earningsResponse.ok) {
          throw new Error(
            earningsData.message || "Could not load your earnings.",
          );
        }

        if (cancelled) return;

        setProducts(productsData.products || []);
        setEarnings(earningsData.earnings || EMPTY_EARNINGS);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading the dashboard.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  const tabs: {
    id: SellerTab;
    label: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "add", label: "Add Product", icon: PlusCircle },
    { id: "products", label: "My Products", icon: Package },
    { id: "earnings", label: "Sales & Earnings", icon: DollarSign },
  ];

  const handleAddProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSubmitError("");
    setSubmitSuccess("");

    if (!category) {
      setSubmitError("Please select a category.");
      return;
    }

    if (!thumbnailFile) {
      setSubmitError("Please upload a product thumbnail.");
      return;
    }

    if (previewFiles.length === 0) {
      setSubmitError("Please upload at least one preview image.");
      return;
    }

    if (previewFiles.length > 5) {
      setSubmitError("You can upload a maximum of 5 preview images.");
      return;
    }

    if (!digitalFile) {
      setSubmitError("Please upload your digital product file.");
      return;
    }

    const allowedImages = ["image/jpeg", "image/png", "image/webp"];
    const allowedDigitalFiles = [
      "application/zip",
      "application/x-zip-compressed",
      "application/pdf",
    ];

    const allImages = [thumbnailFile, ...previewFiles];

    if (allImages.some((file) => !allowedImages.includes(file.type))) {
      setSubmitError("Images must be JPEG, PNG, or WEBP.");
      return;
    }

    if (!allowedDigitalFiles.includes(digitalFile.type)) {
      setSubmitError("Digital files must be ZIP or PDF.");
      return;
    }

    if (
      [thumbnailFile, ...previewFiles, digitalFile].some(
        (file) => file.size > 50 * 1024 * 1024,
      )
    ) {
      setSubmitError("Each uploaded file must be smaller than 50 MB.");
      return;
    }

    const regularPrice = Number(price);
    const discount = discountPrice ? Number(discountPrice) : undefined;

    if (!Number.isFinite(regularPrice) || regularPrice <= 0) {
      setSubmitError("Enter a valid regular price.");
      return;
    }

    if (
      discount !== undefined &&
      (!Number.isFinite(discount) || discount <= 0 || discount >= regularPrice)
    ) {
      setSubmitError("Discount price must be lower than regular price.");
      return;
    }

    const selectedThumbnail = thumbnailFile;
    const selectedPreviews = previewFiles;
    const selectedDigitalFile = digitalFile;
    const form = e.currentTarget;

    try {
      setSubmitting(true);

      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Authentication required. Please log in again.");
      }

      const formData = new FormData();

      formData.append("name", name.trim());
      formData.append("categoryId", category);
      formData.append("shortDescription", shortDesc.trim());
      formData.append("description", description.trim());
      formData.append("regularPrice", String(regularPrice));

      if (discount !== undefined) {
        formData.append("discountPrice", String(discount));
      }


      if (tags.trim()) {
        formData.append("tags", tags.trim());
      }

      formData.append("thumbnail", selectedThumbnail);

      selectedPreviews.forEach((file) => {
        formData.append("previewImages", file);
      });

      formData.append("digitalFile", selectedDigitalFile);

      const response = await fetch(`${API_URL}/api/products`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokenData.token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product submission failed.");
      }

      setSubmitSuccess(
        data.message || "Product submitted successfully for approval.",
      );

      setName("");
      setCategory(categories[0]?._id || "");
      setPrice("49");
      setDiscountPrice("");
      setShortDesc("");
      setDescription("");
      setTags("");
      setThumbnailFile(null);
      setPreviewFiles([]);
      setDigitalFile(null);

      form.reset();

 
      const productsResponse = await fetch(
        `${API_URL}/api/products/my-products`,
        {
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
          },
          cache: "no-store",
        },
      );

      if (productsResponse.ok) {
        const productsData = await productsResponse.json();
        setProducts(productsData.products || []);
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Something went wrong while submitting your product.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="bg-[#F7F5F0] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#0F766E]">
            Creator Studio
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111318] mt-1">
            Seller Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-8">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition ${
                activeTab === id
                  ? "bg-[#111318] text-white shadow-sm"
                  : "bg-white border border-[#E3DFD7] text-[#111318] hover:border-[#111318]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white border border-[#E3DFD7] rounded-3xl p-10 flex items-center justify-center gap-3 text-sm text-[#5A6070]">
            <Loader2 className="w-5 h-5 animate-spin" />
            Loading seller dashboard...
          </div>
        ) : error ? (
          <div className="bg-white border border-red-200 rounded-3xl p-6 flex items-start gap-3 text-sm text-red-700">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <div>
              <p className="font-bold">Unable to load seller dashboard</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <div className="font-mono text-[11px] uppercase text-[#5A6070]">
                  Total Products
                </div>
                <div className="text-3xl font-extrabold text-[#111318] mt-1">
                  {products.length}
                </div>
              </div>

              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <div className="font-mono text-[11px] uppercase text-[#5A6070]">
                  Gross Sales
                </div>
                <div className="text-3xl font-extrabold text-[#1D4ED8] mt-1">
                  {formatBDT(earnings.grossSales)}
                </div>
              </div>

              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <div className="font-mono text-[11px] uppercase text-[#5A6070]">
                  Net Earnings (90%)
                </div>
                <div className="text-3xl font-extrabold text-[#0F766E] mt-1">
                  {formatBDT(earnings.netEarnings)}
                </div>
              </div>

              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <div className="font-mono text-[11px] uppercase text-[#5A6070]">
                  Platform Fee (10%)
                </div>
                <div className="text-3xl font-extrabold text-[#F97316] mt-1">
                  {formatBDT(earnings.platformCommission)}
                </div>
              </div>
            </div>

            {activeTab === "overview" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#1A1A1A]">
                    Seller Overview
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Your marketplace performance at a glance.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-2xl border border-[#E3DFD7] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500">Total Products</p>
                      <Package className="text-[#F97316]" size={20} />
                    </div>
                    <p className="mt-3 text-3xl font-bold text-[#1A1A1A]">
                      {products.length}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      All your listed products
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E3DFD7] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500">Completed Orders</p>
                      <CheckCircle2 className="text-[#0F766E]" size={20} />
                    </div>
                    <p className="mt-3 text-3xl font-bold text-[#1A1A1A]">
                      {earnings.totalOrders}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Paid and completed orders
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E3DFD7] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500">Items Sold</p>
                      <Package className="text-[#1D4ED8]" size={20} />
                    </div>
                    <p className="mt-3 text-3xl font-bold text-[#1A1A1A]">
                      {earnings.totalItemsSold}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Total units sold
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E3DFD7] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500">Net Earnings</p>
                      <DollarSign className="text-[#0F766E]" size={20} />
                    </div>
                    <p className="mt-3 text-3xl font-bold text-[#1A1A1A]">
                      {formatBDT(earnings.netEarnings)}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      After 10% commission
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  <div className="rounded-2xl border border-[#E3DFD7] bg-white p-6 lg:col-span-2">
                    <h3 className="text-lg font-bold text-[#1A1A1A]">
                      Sales by Product
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Number of units sold for each product.
                    </p>

                    {products.length > 0 ? (
                      <div className="mt-6 h-[280px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={products
                              .slice()
                              .sort(
                                (a, b) =>
                                  (b.salesCount ?? 0) - (a.salesCount ?? 0),
                              )
                              .slice(0, 8)
                              .map((product) => ({
                                name:
                                  product.name.length > 16
                                    ? `${product.name.slice(0, 16)}...`
                                    : product.name,
                                sales: product.salesCount ?? 0,
                              }))}
                            margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              vertical={false}
                            />
                            <XAxis
                              dataKey="name"
                              tick={{ fontSize: 11 }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <YAxis
                              allowDecimals={false}
                              axisLine={false}
                              tickLine={false}
                              tick={{ fontSize: 12 }}
                            />
                            <Tooltip />
                            <Bar
                              dataKey="sales"
                              name="Units Sold"
                              fill="#F97316"
                              radius={[6, 6, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="py-16 text-center text-sm text-gray-500">
                        You haven't listed any products yet.
                      </p>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[#E3DFD7] bg-white p-6">
                    <h3 className="text-lg font-bold text-[#1A1A1A]">
                      Product Status
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Review your product approval status.
                    </p>

                    <div className="mt-6 space-y-5">
                      {[
                        {
                          label: "Approved",
                          status: "approved",
                          color: "bg-[#0F766E]",
                        },
                        {
                          label: "Pending",
                          status: "pending",
                          color: "bg-[#F97316]",
                        },
                        {
                          label: "Rejected",
                          status: "rejected",
                          color: "bg-red-500",
                        },
                      ].map((item) => {
                        const count = products.filter(
                          (product) => product.status === item.status,
                        ).length;

                        return (
                          <div key={item.status}>
                            <div className="mb-2 flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-600">
                                {item.label}
                              </span>
                              <span className="font-bold text-[#1A1A1A]">
                                {count}
                              </span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                              <div
                                className={`h-full rounded-full ${item.color}`}
                                style={{
                                  width: `${
                                    products.length
                                      ? (count / products.length) * 100
                                      : 0
                                  }%`,
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[#E3DFD7] bg-white p-5">
                    <p className="text-sm text-gray-500">Gross Sales</p>
                    <p className="mt-2 text-2xl font-bold text-[#1A1A1A]">
                      {formatBDT(earnings.grossSales)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E3DFD7] bg-white p-5">
                    <p className="text-sm text-gray-500">Platform Commission</p>
                    <p className="mt-2 text-2xl font-bold text-[#1A1A1A]">
                      {formatBDT(earnings.platformCommission)}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      10% of gross sales
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E3DFD7] bg-white p-5">
                    <p className="text-sm text-gray-500">Your Earnings</p>
                    <p className="mt-2 text-2xl font-bold text-[#0F766E]">
                      {formatBDT(earnings.netEarnings)}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      90% of gross sales
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "add" && (
              <form
                onSubmit={handleAddProduct}
                className="bg-white border border-[#E3DFD7] rounded-3xl p-6 sm:p-8 max-w-2xl space-y-5"
              >
                <div>
                  <h2 className="font-bold text-lg text-[#111318]">
                    Publish a New Digital Asset
                  </h2>
                  <p className="text-sm text-[#5A6070] mt-1">
                    Upload your digital product and submit it for admin
                    approval.
                  </p>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                    Product Title
                  </label>
                  <input
                    required
                    minLength={3}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Atlas Dashboard UI Kit"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm outline-none focus:border-[#111318]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                    Category
                  </label>

                  <select
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    disabled={categoriesLoading || categories.length === 0}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm disabled:opacity-60"
                  >
                    <option value="">
                      {categoriesLoading
                        ? "Loading categories..."
                        : "Select category"}
                    </option>

                    {categories.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.name}
                      </option>
                    ))}
                  </select>

                  {categoryError && (
                    <p className="mt-1 text-xs text-red-600">{categoryError}</p>
                  )}

                  {!categoriesLoading &&
                    categories.length === 0 &&
                    !categoryError && (
                      <p className="mt-1 text-xs text-red-600">
                        No active categories are available.
                      </p>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                      Regular Price (BDT)
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm outline-none focus:border-[#111318]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                      Discount Price (Optional)
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={discountPrice}
                      onChange={(e) => setDiscountPrice(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm outline-none focus:border-[#111318]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                    Short Description
                  </label>
                  <textarea
                    required
                    minLength={10}
                    maxLength={200}
                    rows={2}
                    value={shortDesc}
                    onChange={(e) => setShortDesc(e.target.value)}
                    placeholder="A short introduction to your product..."
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm outline-none focus:border-[#111318]"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    10–200 characters.
                  </p>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                    Full Description
                  </label>
                  <textarea
                    required
                    minLength={20}
                    maxLength={3000}
                    rows={5}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your product, its features, and what buyers will receive..."
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm outline-none focus:border-[#111318]"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    20–3000 characters.
                  </p>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                    Tags
                  </label>
                  <input
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="dashboard, ui, template, react"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm outline-none focus:border-[#111318]"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Separate tags with commas. Maximum 10 tags, 30 characters
                    each.
                  </p>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                    Product Thumbnail
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    required
                    onChange={(e) =>
                      setThumbnailFile(e.target.files?.[0] || null)
                    }
                    className="w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[#111318] file:px-4 file:py-2 file:text-white"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    One JPEG, PNG, or WEBP image.
                  </p>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                    Preview Images
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    required
                    onChange={(e) =>
                      setPreviewFiles(Array.from(e.target.files || []))
                    }
                    className="w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[#111318] file:px-4 file:py-2 file:text-white"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Select 1–5 JPEG, PNG, or WEBP images.
                    {previewFiles.length > 0 &&
                      ` ${previewFiles.length} selected.`}
                  </p>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                    Digital Product File
                  </label>
                  <input
                    type="file"
                    accept=".zip,.pdf,application/zip,application/x-zip-compressed,application/pdf"
                    required
                    onChange={(e) =>
                      setDigitalFile(e.target.files?.[0] || null)
                    }
                    className="w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[#111318] file:px-4 file:py-2 file:text-white"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    One ZIP or PDF file. This file will be stored privately.
                  </p>
                </div>

                {submitError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    {submitError}
                  </div>
                )}

                {submitSuccess && (
                  <div className="rounded-xl border border-[#0F766E]/20 bg-[#0F766E]/10 p-3 text-sm text-[#0F766E]">
                    {submitSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    submitting || categoriesLoading || categories.length === 0
                  }
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F97316] text-white text-sm font-bold hover:bg-[#ea580c] transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? "Submitting Product..." : "Submit for Approval"}
                </button>
              </form>
            )}

            {activeTab === "products" && (
              <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6 overflow-x-auto">
                <h2 className="font-bold text-lg text-[#111318] mb-4">
                  My Products
                </h2>

                <table className="w-full text-sm text-left min-w-[560px]">
                  <thead>
                    <tr className="border-b border-[#E3DFD7] font-mono text-xs text-[#5A6070]">
                      <th className="py-2.5 pr-4">Product</th>
                      <th className="py-2.5 pr-4">Category</th>
                      <th className="py-2.5 pr-4">Price</th>
                      <th className="py-2.5 pr-4">Sales</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {products.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-8 text-center text-[#5A6070]"
                        >
                          You haven't submitted any products yet.
                        </td>
                      </tr>
                    ) : (
                      products.map((product) => (
                        <tr
                          key={product._id}
                          className="border-b border-[#E3DFD7] last:border-none"
                        >
                          <td className="py-3.5 pr-4 font-semibold text-[#111318]">
                            {product.name}
                          </td>
                          <td className="py-3.5 pr-4 text-[#5A6070]">
                            {product.categoryName || "Uncategorized"}
                          </td>
                          <td className="py-3.5 pr-4 font-mono">
                            {formatBDT(
                              product.discountPrice ?? product.regularPrice,
                            )}
                          </td>
                          <td className="py-3.5 pr-4 font-mono">
                            {product.salesCount ?? 0}
                          </td>
                          <td className="py-3.5">
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-mono text-xs font-bold ${
                                product.status === "approved"
                                  ? "bg-[#0F766E]/10 text-[#0F766E]"
                                  : product.status === "rejected"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-[#F97316]/10 text-[#F97316]"
                              }`}
                            >
                              {product.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "earnings" && (
              <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6">
                <h2 className="font-bold text-lg text-[#111318] mb-3">
                  90/10 Creator Revenue Split
                </h2>

                <p className="text-sm text-[#5A6070] mb-6">
                  PixelMart retains a flat 10% platform fee. You keep 90% of
                  every verified sale.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-4">
                    <div className="font-mono text-xs text-[#5A6070]">
                      Gross Sales
                    </div>
                    <div className="font-mono text-2xl font-extrabold mt-1">
                      {formatBDT(earnings.grossSales)}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-4">
                    <div className="font-mono text-xs text-[#5A6070]">
                      Platform Fee (10%)
                    </div>
                    <div className="font-mono text-2xl font-extrabold text-[#F97316] mt-1">
                      -{formatBDT(earnings.platformCommission)}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#0F766E]/10 border border-[#0F766E]/25 p-4">
                    <div className="font-mono text-xs text-[#0F766E] font-bold">
                      Net Payout (90%)
                    </div>
                    <div className="font-mono text-2xl font-extrabold text-[#0F766E] mt-1">
                      {formatBDT(earnings.netEarnings)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <div className="rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-4">
                    <div className="font-mono text-xs text-[#5A6070]">
                      Completed Orders
                    </div>
                    <div className="font-mono text-2xl font-extrabold mt-1">
                      {earnings.totalOrders}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-4">
                    <div className="font-mono text-xs text-[#5A6070]">
                      Items Sold
                    </div>
                    <div className="font-mono text-2xl font-extrabold mt-1">
                      {earnings.totalItemsSold}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
