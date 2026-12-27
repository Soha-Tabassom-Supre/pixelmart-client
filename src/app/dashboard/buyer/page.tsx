"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  ShoppingBag,
  MessageSquare,
  User,
  Download,
  Star,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type BuyerTab = "overview" | "purchases" | "reviews" | "profile";

interface Purchase {
  _id: string;
  orderId: string;
  productId: string;
  productName: string;
  price: number;
  date: string;
  status: string;
  canDownload: boolean;
}

interface BuyerReview {
  _id: string;
  productName: string;
  rating: number;
  comment: string;
  date: string;
  isHidden: boolean;
}

interface DownloadRecord {
  _id: string;
  productId: string;
  productName: string;
  downloadedAt: string;
}

interface BuyerProfile {
  name: string;
  email: string;
  emailVerified: boolean;
  role: string;
  accountStatus: string;
  sellerStatus: string;
  createdAt: string;
}

interface Order {
  _id: string;
  items: {
    productId: string;
    productName: string;
    unitPrice: number;
    quantity: number;
    subtotal: number;
  }[];
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
}

interface ActivityItem {
  month: string;
  items: number;
}

const getDateLabel = (date: string) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const buildActivity = (history: DownloadRecord[]): ActivityItem[] => {
  const now = new Date();
  const months: ActivityItem[] = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);

    const year = date.getFullYear();
    const monthIndex = date.getMonth();

    const count = history.filter((record) => {
      const downloadedAt = new Date(record.downloadedAt);

      return (
        !Number.isNaN(downloadedAt.getTime()) &&
        downloadedAt.getFullYear() === year &&
        downloadedAt.getMonth() === monthIndex
      );
    }).length;

    months.push({
      month: date.toLocaleDateString("en-US", { month: "short" }),
      items: count,
    });
  }

  return months;
};

export default function BuyerDashboardPage() {
  const [activeTab, setActiveTab] = useState<BuyerTab>("overview");

  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [reviews, setReviews] = useState<BuyerReview[]>([]);
  const [downloads, setDownloads] = useState<DownloadRecord[]>([]);
  const [profile, setProfile] = useState<BuyerProfile | null>(null);

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [profileName, setProfileName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [downloadingProduct, setDownloadingProduct] = useState<string | null>(
    null,
  );
  const [downloadError, setDownloadError] = useState("");
 const [activity, setActivity] = useState<ReturnType<typeof buildActivity>>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadBuyerData() {
      try {
        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error("Please log in again to access your dashboard.");
        }

        const headers = {
          Authorization: `Bearer ${tokenData.token}`,
        };

        const [ordersRes, reviewsRes, downloadsRes, profileRes] =
          await Promise.all([
            fetch(`${API_URL}/api/orders/my-orders`, { headers }),
            fetch(`${API_URL}/api/reviews/my-reviews`, { headers }),
            fetch(`${API_URL}/api/downloads/history`, { headers }),
            fetch(`${API_URL}/api/users/me`,{headers}),
          ]);

        if (
          !ordersRes.ok ||
          !reviewsRes.ok ||
          !downloadsRes.ok ||
          !profileRes.ok
        ) {
          throw new Error("Unable to load all dashboard data. Please refresh.");
        }

        const [ordersJson, reviewsJson, downloadsJson, profileJson] =
          await Promise.all([
            ordersRes.json(),
            reviewsRes.json(),
            downloadsRes.json(),
            profileRes.json(),
          ]);

        if (cancelled) return;

        const orderList: Order[] = ordersJson.orders || [];

        const purchaseList: Purchase[] = orderList.flatMap((order) =>
          (order.items || []).map((item) => ({
            _id: `${order._id}-${item.productId}`,
            orderId: order._id,
            productId: item.productId,
            productName: item.productName,
            price: item.subtotal,
            date: order.createdAt,
            status:
              order.paymentStatus === "paid" &&
              order.orderStatus === "completed"
                ? "Paid"
                : "Pending",
            canDownload:
              order.paymentStatus === "paid" &&
              order.orderStatus === "completed",
          })),
        );

        const reviewList: BuyerReview[] = (reviewsJson.reviews || []).map(
          (review: {
            _id: string;
            product?: { name?: string } | null;
            rating: number;
            comment: string;
            createdAt: string;
            isHidden?: boolean;
          }) => ({
            _id: review._id,
            productName: review.product?.name || "Deleted Product",
            rating: review.rating,
            comment: review.comment,
            date: review.createdAt,
            isHidden: review.isHidden === true,
          }),
        );

        const downloadList: DownloadRecord[] = downloadsJson.history || [];

        const user: BuyerProfile = profileJson.user;

        setPurchases(purchaseList);
        setReviews(reviewList);
        setDownloads(downloadList);
        setProfile(user);
        setProfileName(user.name || "");
      } catch (error) {
        if (!cancelled) {
          setPageError(
            error instanceof Error
              ? error.message
              : "Something went wrong while loading your dashboard.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBuyerData();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setActivity(buildActivity(downloads));
  }, [downloads]);

  const successfulPurchases = purchases.filter(
    (purchase) => purchase.canDownload,
  );

  const totalSpent = successfulPurchases.reduce(
    (sum, purchase) => sum + purchase.price,
    0,
  );


  const tabs: {
    id: BuyerTab;
    label: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "purchases", label: "My Purchases", icon: ShoppingBag },
    { id: "reviews", label: "My Reviews", icon: MessageSquare },
    { id: "profile", label: "Profile", icon: User },
  ];

  const handleDownload = async (productId: string) => {
    setDownloadingProduct(productId);
    setDownloadError("");

    try {
      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Please log in again before downloading.");
      }

      const response = await fetch(`${API_URL}/api/downloads/${productId}`, {
        headers: {
          Authorization: `Bearer ${tokenData.token}`,
        },
      });

      const json = await response.json();

      if (!response.ok || !json.downloadUrl) {
        throw new Error(json.message || "Unable to download this product.");
      }

      window.open(json.downloadUrl, "_blank", "noopener,noreferrer");

      const historyResponse = await fetch(`${API_URL}/api/downloads/history`, {
        headers: {
          Authorization: `Bearer ${tokenData.token}`,
        },
      });

      if (historyResponse.ok) {
        const historyJson = await historyResponse.json();
        setDownloads(historyJson.history || []);
      }
    } catch (error) {
      setDownloadError(
        error instanceof Error ? error.message : "Download failed.",
      );
    } finally {
      setDownloadingProduct(null);
    }
  };

  const handleProfileSave = async () => {
    const trimmedName = profileName.trim();

    if (!trimmedName) {
      setProfileMessage("Display name cannot be empty.");
      return;
    }

    setSavingProfile(true);
    setProfileMessage("");

    try {
      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Please log in again.");
      }

     const response = await fetch(`${API_URL}/api/users/me`, {
       method: "PATCH",
       headers: {
         Authorization: `Bearer ${tokenData.token}`,
         "Content-Type": "application/json",
       },
       body: JSON.stringify({ name: trimmedName }),
     });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Unable to update your profile.");
      }

      setProfile(json.user);
      setProfileName(json.user.name);
      setProfileMessage("Profile updated successfully.");
    } catch (error) {
      setProfileMessage(
        error instanceof Error ? error.message : "Profile update failed.",
      );
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <main className="bg-[#F7F5F0] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#F97316]">
              Buyer Workspace
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111318] mt-1">
              Buyer Dashboard
            </h1>
          </div>

          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111318] text-white text-xs font-bold hover:opacity-90 transition"
          >
            <span>Browse Assets</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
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

        {pageError && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 text-sm">
            {pageError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
            <div className="font-mono text-[11px] uppercase text-[#5A6070]">
              Purchased Assets
            </div>
            <div className="text-3xl font-extrabold text-[#111318] mt-1">
              {loading ? "—" : successfulPurchases.length}
            </div>
          </div>

          <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
            <div className="font-mono text-[11px] uppercase text-[#5A6070]">
              Total Spent
            </div>
            <div className="text-3xl font-extrabold text-[#0F766E] mt-1">
              {loading ? "—" : `৳${totalSpent.toLocaleString()}`}
            </div>
          </div>

          <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
            <div className="font-mono text-[11px] uppercase text-[#5A6070]">
              Reviews Written
            </div>
            <div className="text-3xl font-extrabold text-[#1D4ED8] mt-1">
              {loading ? "—" : reviews.length}
            </div>
          </div>

          <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
            <div className="font-mono text-[11px] uppercase text-[#5A6070]">
              Account Status
            </div>
            <div className="text-xl font-extrabold text-[#0F766E] mt-2 capitalize">
              {loading ? "—" : profile?.accountStatus || "Unknown"}
            </div>
          </div>
        </div>

        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#E3DFD7] rounded-3xl p-6">
              <h2 className="font-bold text-lg text-[#111318] mb-5">
                Monthly Downloads
              </h2>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activity}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#E3DFD7"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: "#5A6070", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "#5A6070", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip />
                    <Bar dataKey="items" fill="#1D4ED8" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#E3DFD7] rounded-3xl p-6">
              <h2 className="font-bold text-lg text-[#111318] mb-4">
                Quick Actions
              </h2>

              <div className="space-y-3">
                <Link
                  href="/explore"
                  className="block rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-4 hover:border-[#111318] transition"
                >
                  <div className="font-bold text-sm text-[#111318]">
                    Discover New Templates
                  </div>
                  <p className="text-xs text-[#5A6070] mt-0.5">
                    Browse approved UI kits, code, and 3D packs.
                  </p>
                </Link>

                <Link
                  href="/?apply=true#become-seller"
                  className="block rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-4 hover:border-[#111318] transition"
                >
                  <div className="font-bold text-sm text-[#111318]">
                    Become a Seller
                  </div>
                  <p className="text-xs text-[#5A6070] mt-0.5">
                    Publish your own assets and keep 90% revenue.
                  </p>
                </Link>
              </div>
            </div>
          </div>
        )}

        {activeTab === "purchases" && (
          <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6 overflow-x-auto">
            <h2 className="font-bold text-lg text-[#111318] mb-4">
              My Purchased Assets
            </h2>

            {downloadError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 mb-4 text-sm">
                {downloadError}
              </div>
            )}

            <table className="w-full text-sm text-left min-w-[700px]">
              <thead>
                <tr className="border-b border-[#E3DFD7] font-mono text-xs text-[#5A6070]">
                  <th className="py-2.5 pr-4">Order ID</th>
                  <th className="py-2.5 pr-4">Product</th>
                  <th className="py-2.5 pr-4">Format</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Price</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Download</th>
                </tr>
              </thead>

              <tbody>
                {purchases.map((purchase) => (
                  <tr
                    key={purchase._id}
                    className="border-b border-[#E3DFD7] last:border-none"
                  >
                    <td className="py-3.5 pr-4 font-mono text-xs">
                      {purchase.orderId.slice(-8).toUpperCase()}
                    </td>

                    <td className="py-3.5 pr-4 font-semibold text-[#111318]">
                      {purchase.productName}
                    </td>

                    <td className="py-3.5 pr-4 font-mono text-xs text-[#5A6070]">
                      Digital file
                    </td>

                    <td className="py-3.5 pr-4 text-[#5A6070]">
                      {getDateLabel(purchase.date)}
                    </td>

                    <td className="py-3.5 pr-4 font-mono font-bold">
                      ৳{purchase.price.toLocaleString()}
                    </td>

                    <td className="py-3.5 pr-4">
                      <span
                        className={`text-xs font-bold ${
                          purchase.canDownload
                            ? "text-[#0F766E]"
                            : "text-[#D97706]"
                        }`}
                      >
                        {purchase.status}
                      </span>
                    </td>

                    <td className="py-3.5">
                      <button
                        type="button"
                        disabled={
                          !purchase.canDownload ||
                          downloadingProduct === purchase.productId
                        }
                        onClick={() => handleDownload(purchase.productId)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1D4ED8] text-white text-xs font-bold hover:opacity-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {downloadingProduct === purchase.productId
                          ? "Preparing..."
                          : "Download"}
                      </button>
                    </td>
                  </tr>
                ))}

                {!loading && purchases.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-sm text-[#5A6070]"
                    >
                      You haven't made any purchases yet.
                      <div className="mt-3">
                        <Link
                          href="/explore"
                          className="font-bold text-[#1D4ED8]"
                        >
                          Explore products
                        </Link>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6 space-y-4">
            <h2 className="font-bold text-lg text-[#111318]">
              My Submitted Reviews
            </h2>

            {reviews.map((review) => (
              <div
                key={review._id}
                className="rounded-2xl bg-[#F7F5F0] border border-[#E3DFD7] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                  <strong className="text-[#111318]">
                    {review.productName}
                  </strong>
                  <span className="font-mono text-[#5A6070]">
                    {getDateLabel(review.date)}
                  </span>
                </div>

                <div className="flex items-center gap-0.5 text-[#D97706] mb-1.5">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>

                <p className="text-sm text-[#111318]">{review.comment}</p>

                {review.isHidden && (
                  <p className="text-xs text-red-600 font-semibold mt-2">
                    This review is currently hidden by moderation.
                  </p>
                )}
              </div>
            ))}

            {!loading && reviews.length === 0 && (
              <p className="text-sm text-[#5A6070] py-8 text-center">
                You haven't written any reviews yet.
              </p>
            )}
          </div>
        )}

        {activeTab === "profile" && (
          <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6 sm:p-8 max-w-xl">
            <h2 className="font-bold text-lg text-[#111318] mb-5">
              Profile Settings
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                  Display Name
                </label>

                <input
                  type="text"
                  value={profileName}
                  onChange={(event) => setProfileName(event.target.value)}
                  disabled={loading || savingProfile}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm outline-none focus:border-[#111318] disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                  Email
                </label>

                <input
                  type="email"
                  disabled
                  value={profile?.email || ""}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#5A6070]"
                />
              </div>

              <div className="text-xs text-[#5A6070]">
                Email verification:{" "}
                <span className="font-bold">
                  {profile?.emailVerified ? "Verified" : "Not verified"}
                </span>
              </div>

              {profileMessage && (
                <p className="text-sm text-[#0F766E]">{profileMessage}</p>
              )}

              <button
                type="button"
                onClick={handleProfileSave}
                disabled={loading || savingProfile || !profile}
                className="px-5 py-2.5 rounded-full bg-[#111318] text-white text-xs font-bold hover:opacity-90 transition disabled:opacity-50"
              >
                {savingProfile ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
