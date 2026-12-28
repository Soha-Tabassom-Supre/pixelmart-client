"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  LayoutDashboard,
  ShieldCheck,
  Users,
  ShoppingCart,
  Tags,
  Plus,
  Pencil,
  Power,
  RefreshCw,
  Loader2,
  X,
  Star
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

type AdminTab = "overview" | "approvals" |  "featured" |"users" | "orders" | "categories"|"reviews"|"seller-applications";

interface AdminDashboardData {
  users: {
    totalUsers: number;
    totalBuyers: number;
    totalSellers: number;
    totalAdmins: number;
    pendingSellerApplications: number;
  };
  products: {
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
    rejectedProducts: number;
  };
  orders: {
    totalOrders: number;
    paidOrders: number;
    grossRevenue: number;
    currency: string;
    paymentStatuses: Record<string, number>;
  };
  monthlySales: {
    year: number;
    month: number;
    totalOrders: number;
    totalRevenue: number;
  }[];
  monthlyRegistrations: {
    year: number;
    month: number;
    totalUsers: number;
  }[];
  categoryDistribution: {
    categoryId: string;
    categoryName: string;
    totalProducts: number;
  }[];
  generatedAt: string;
}
interface ModerationItem {
  _id: string;
  name: string;
  sellerId?: string;
  regularPrice?: number;
  discountPrice?: number;
  status: "pending" | "approved" | "rejected";
  createdAt?: string;
}

interface FeaturedProduct {
  _id: string;
  name: string;
  regularPrice?: number;
  discountPrice?: number;
  status: "approved";
  isFeatured: boolean;
  createdAt?: string;
}

interface FeaturedProductPagination {
  currentPage: number;
  limit: number;
  totalProducts: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "buyer" | "seller" | "admin";
  accountStatus: "active" | "blocked";
  sellerStatus?:
    | "not_applied"
    | "pending"
    | "rejected"
    | "active"
    | "suspended";
  createdAt?: string;
}

interface UserPagination {
  currentPage: number;
  limit: number;
  totalUsers: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface Category {
  _id: string;
  name: string;
  description: string;
  slug: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AdminOrderItem {
  productId: string;
  sellerId: string;
  productName: string;
  thumbnail?:
    | {
        url?: string;
      }
    | string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

interface AdminOrder {
  _id: string;
  buyerId: string;
  items: AdminOrderItem[];
  totalAmount: number;
  currency: string;
  orderStatus: "pending" | "completed";
  paymentStatus: "unpaid" | "paid";
  paymentId: string | null;
  createdAt: string;
  updatedAt: string;
}

interface OrderPagination {
  totalOrders: number;
  currentPage: number;
  totalPages: number;
  limit: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface AdminReview {
  _id: string;
  buyerId: string;
  productId: string;
  buyer: {
    name: string;
    email: string;
  } | null;
  product: {
    name: string;
  } | null;
  rating: number;
  comment: string;
  isHidden: boolean;
  moderationReason?: string;
  moderatedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface ReviewPagination {
  totalReviews: number;
  currentPage: number;
  totalPages: number;
  limit: number;
}

interface SellerApplication {
  businessName: string;
  description: string;
  reason: string;
  status: "pending";
  appliedAt: string;
  reviewedAt: string | null;
  rejectionReason: string | null;
}

interface PendingSellerApplication {
  _id: string;
  name: string;
  sellerApplication: SellerApplication;
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

async function adminRequest(endpoint: string, options: RequestInit = {}) {
  const { data: tokenData, error: tokenError } = await authClient.token();

  if (tokenError || !tokenData?.token) {
    throw new Error("Unable to authenticate admin.");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${tokenData.token}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    credentials: "include",
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || "Request failed.");
  }

  return result;
}

function buildMonthlySales(data: AdminDashboardData["monthlySales"]) {
  const now = new Date();

  const months = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + index, 1),
    );

    return {
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      label: `${MONTH_NAMES[date.getUTCMonth()]} ${String(
        date.getUTCFullYear(),
      ).slice(-2)}`,
      revenue: 0,
      orders: 0,
    };
  });

  const salesMap = new Map(
    data.map((item) => [`${item.year}-${item.month}`, item]),
  );

  return months.map((month) => {
    const record = salesMap.get(`${month.year}-${month.month}`);

    return {
      ...month,
      revenue: record?.totalRevenue ?? 0,
      orders: record?.totalOrders ?? 0,
    };
  });
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [queue, setQueue] = useState<ModerationItem[]>([]);
  const [approvalsLoading, setApprovalsLoading] = useState(false);
  const [approvalsError, setApprovalsError] = useState("");
  const [approvalActionId, setApprovalActionId] = useState<string | null>(null);
  const [approvalRefresh, setApprovalRefresh] = useState(0);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("");
  const [userStatusFilter, setUserStatusFilter] = useState("");
  const [userPage, setUserPage] = useState(1);
  const [userPagination, setUserPagination] = useState<UserPagination | null>(
    null,
  );
  const [userActionId, setUserActionId] = useState<string | null>(null);
  const [userRefresh, setUserRefresh] = useState(0);

  const [featuredProducts, setFeaturedProducts] = useState<FeaturedProduct[]>(
    [],
  );
  const [featuredLoading, setFeaturedLoading] = useState(false);
  const [featuredError, setFeaturedError] = useState("");
  const [featuredSearch, setFeaturedSearch] = useState("");
  const [featuredPage, setFeaturedPage] = useState(1);
  const [featuredPagination, setFeaturedPagination] =
    useState<FeaturedProductPagination | null>(null);
  const [featuredActionId, setFeaturedActionId] = useState<string | null>(null);
  const [featuredRefresh, setFeaturedRefresh] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoryError, setCategoryError] = useState("");
  const [categoryMessage, setCategoryMessage] = useState("");

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [categorySubmitting, setCategorySubmitting] = useState(false);
  const [categoryActionId, setCategoryActionId] = useState<string | null>(null);

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [orderPage, setOrderPage] = useState(1);
  const [orderPagination, setOrderPagination] =
    useState<OrderPagination | null>(null);
  const [orderRefresh, setOrderRefresh] = useState(0);

  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [orderDetailsLoading, setOrderDetailsLoading] = useState(false);
  const [orderDetailsError, setOrderDetailsError] = useState("");
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState("");
  const [reviewStatusFilter, setReviewStatusFilter] = useState("all");
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewPagination, setReviewPagination] =
    useState<ReviewPagination | null>(null);
  const [reviewRefresh, setReviewRefresh] = useState(0);
  const [reviewActionId, setReviewActionId] = useState<string | null>(null);
  const [sellerApplications, setSellerApplications] = useState<
    PendingSellerApplication[]
  >([]);
  const [sellerApplicationsLoading, setSellerApplicationsLoading] =
    useState(false);
  const [sellerApplicationsError, setSellerApplicationsError] = useState("");
  const [sellerApplicationRefresh, setSellerApplicationRefresh] = useState(0);
  const [sellerApplicationActionId, setSellerApplicationActionId] = useState<
    string | null
  >(null);
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await adminRequest("/api/admin/dashboard");

        if (!result.success) {
          throw new Error(result.message || "Failed to load admin dashboard.");
        }

        setDashboard(result.dashboard);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  useEffect(() => {
    if (activeTab !== "categories") return;

    let cancelled = false;

    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoryError("");

        const result = await adminRequest("/api/categories/admin/all");

        if (!cancelled) {
          setCategories(result.categories ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setCategoryError(
            err instanceof Error ? err.message : "Failed to load categories.",
          );
        }
      } finally {
        if (!cancelled) {
          setCategoriesLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== "approvals") return;

    let cancelled = false;

    const fetchPendingProducts = async () => {
      try {
        setApprovalsLoading(true);
        setApprovalsError("");

        const result = await adminRequest("/api/admin/products/pending");

        if (!result.products || !Array.isArray(result.products)) {
          throw new Error("Invalid pending products response.");
        }

        if (!cancelled) {
          setQueue(result.products);
        }
      } catch (err) {
        if (!cancelled) {
          setApprovalsError(
            err instanceof Error
              ? err.message
              : "Failed to load pending products.",
          );
        }
      } finally {
        if (!cancelled) {
          setApprovalsLoading(false);
        }
      }
    };

    fetchPendingProducts();

    return () => {
      cancelled = true;
    };
  }, [activeTab, approvalRefresh]);


useEffect(() => {
  if (activeTab !== "featured") return;

  let cancelled = false;

  const fetchFeaturedProducts = async () => {
    try {
      setFeaturedLoading(true);
      setFeaturedError("");

      const params = new URLSearchParams({
        page: String(featuredPage),
        limit: "10",
        status: "approved",
      });

      if (featuredSearch.trim()) {
        params.set("search", featuredSearch.trim());
      }

      const result = await adminRequest(
        `/api/admin/products?${params.toString()}`,
      );

      if (!Array.isArray(result.products)) {
        throw new Error("Invalid approved products response.");
      }

      if (!cancelled) {
        setFeaturedProducts(result.products);
        setFeaturedPagination(result.pagination ?? null);
      }
    } catch (err) {
      if (!cancelled) {
        setFeaturedProducts([]);
        setFeaturedPagination(null);
        setFeaturedError(
          err instanceof Error
            ? err.message
            : "Failed to load approved products.",
        );
      }
    } finally {
      if (!cancelled) {
        setFeaturedLoading(false);
      }
    }
  };

  fetchFeaturedProducts();

  return () => {
    cancelled = true;
  };
}, [activeTab, featuredPage, featuredSearch, featuredRefresh]);

  useEffect(() => {
    if (activeTab !== "users") return;

    let cancelled = false;

    const fetchUsers = async () => {
      try {
        setUsersLoading(true);
        setUsersError("");

        const params = new URLSearchParams({
          page: String(userPage),
          limit: "10",
        });

        if (userSearch.trim()) {
          params.set("search", userSearch.trim());
        }

        if (userRoleFilter) {
          params.set("role", userRoleFilter);
        }

        if (userStatusFilter) {
          params.set("accountStatus", userStatusFilter);
        }

        const result = await adminRequest(
          `/api/admin/users?${params.toString()}`,
        );

        if (!Array.isArray(result.users)) {
          throw new Error("Invalid users response from server.");
        }

        if (!cancelled) {
          setUsers(result.users);
          setUserPagination(result.pagination ?? null);
        }
      } catch (err) {
        if (!cancelled) {
          setUsersError(
            err instanceof Error ? err.message : "Failed to load users.",
          );
        }
      } finally {
        if (!cancelled) {
          setUsersLoading(false);
        }
      }
    };


    const timeoutId = window.setTimeout(fetchUsers, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [
    activeTab,
    userSearch,
    userRoleFilter,
    userStatusFilter,
    userPage,
    userRefresh,
  ]);

  useEffect(() => {
    if (activeTab !== "orders") return;

    let cancelled = false;

    const fetchOrders = async () => {
      try {
        setOrdersLoading(true);
        setOrdersError("");

        const params = new URLSearchParams({
          page: String(orderPage),
          limit: "10",
        });

        if (orderStatusFilter) {
          params.set("orderStatus", orderStatusFilter);
        }

        if (paymentStatusFilter) {
          params.set("paymentStatus", paymentStatusFilter);
        }

        const result = await adminRequest(
          `/api/orders/admin?${params.toString()}`,
        );

        if (!Array.isArray(result.orders)) {
          throw new Error("Invalid orders response from server.");
        }

        if (!cancelled) {
          setOrders(result.orders);
          setOrderPagination(result.pagination ?? null);
        }
      } catch (err) {
        if (!cancelled) {
          setOrdersError(
            err instanceof Error ? err.message : "Failed to load orders.",
          );
        }
      } finally {
        if (!cancelled) {
          setOrdersLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [
    activeTab,
    orderPage,
    orderStatusFilter,
    paymentStatusFilter,
    orderRefresh,
  ]);

  useEffect(() => {
    if (activeTab !== "reviews") return;

    let cancelled = false;

    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);
        setReviewsError("");

        const params = new URLSearchParams({
          page: String(reviewPage),
          limit: "10",
          status: reviewStatusFilter,
        });

        const result = await adminRequest(
          `/api/admin/reviews?${params.toString()}`,
        );

        if (!Array.isArray(result.reviews)) {
          throw new Error("Invalid reviews response from server.");
        }

        if (!cancelled) {
          setReviews(result.reviews);
          setReviewPagination(result.pagination ?? null);
        }
      } catch (err) {
       if (!cancelled) {
         setReviews([]);
         setReviewPagination(null);
         setReviewsError(
           err instanceof Error ? err.message : "Failed to load reviews.",
         );
       }
      } finally {
        if (!cancelled) {
          setReviewsLoading(false);
        }
      }
    };

    fetchReviews();

    return () => {
      cancelled = true;
    };
  }, [activeTab, reviewPage, reviewStatusFilter, reviewRefresh]);

  useEffect(() => {
    if (activeTab !== "seller-applications") return;

    let cancelled = false;

    const fetchSellerApplications = async () => {
      try {
        setSellerApplicationsLoading(true);
        setSellerApplicationsError("");

        const result = await adminRequest(
          "/api/admin/seller-applications/pending",
        );

        if (!Array.isArray(result.applications)) {
          throw new Error("Invalid seller applications response.");
        }

        if (!cancelled) {
          setSellerApplications(result.applications);
        }
      } catch (err) {
        if (!cancelled) {
          setSellerApplications([]);
          setSellerApplicationsError(
            err instanceof Error
              ? err.message
              : "Failed to load seller applications.",
          );
        }
      } finally {
        if (!cancelled) {
          setSellerApplicationsLoading(false);
        }
      }
    };

    fetchSellerApplications();

    return () => {
      cancelled = true;
    };
  }, [activeTab, sellerApplicationRefresh]);
  const handleReviewVisibility = async (review: AdminReview) => {
    const isHidden = !review.isHidden;

    let moderationReason = "";

    if (isHidden) {
      const input = window.prompt(
        "Enter the reason for hiding this review (10–500 characters):",
      );

      if (input === null) return;

      moderationReason = input.trim();

      if (moderationReason.length < 10 || moderationReason.length > 500) {
        setReviewsError(
          "Moderation reason must be between 10 and 500 characters.",
        );
        return;
      }
    } else {
      const confirmed = window.confirm(
        "Are you sure you want to restore this review?",
      );

      if (!confirmed) return;
    }

    try {
      setReviewActionId(review._id);
      setReviewsError("");

      await adminRequest(`/api/admin/reviews/${review._id}/visibility`, {
        method: "PATCH",
        body: JSON.stringify({
          isHidden,
          ...(isHidden ? { moderationReason } : {}),
        }),
      });
     
      setReviewRefresh((prev) => prev + 1);
    
    } catch (err) {
      setReviewsError(
        err instanceof Error
          ? err.message
          : "Failed to update review visibility.",
      );
    } finally {
      setReviewActionId(null);
    }
  };

  const handleApproveProduct = async (productId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to approve this product?",
    );

    if (!confirmed) return;

    try {
      setApprovalActionId(productId);
      setApprovalsError("");

      await adminRequest(`/api/admin/products/${productId}/approve`, {
        method: "PATCH",
      });

      setQueue((prev) => prev.filter((product) => product._id !== productId));
    } catch (err) {
      setApprovalsError(
        err instanceof Error ? err.message : "Product approval failed.",
      );
    } finally {
      setApprovalActionId(null);
    }
  };

  const handleRejectProduct = async (productId: string) => {
    const rejectionReason = window.prompt(
      "Enter the reason for rejecting this product (10–500 characters):",
    );

    if (rejectionReason === null) return;

    const trimmedReason = rejectionReason.trim();

    if (trimmedReason.length < 10 || trimmedReason.length > 500) {
      setApprovalsError(
        "Rejection reason must be between 10 and 500 characters.",
      );
      return;
    }

    try {
      setApprovalActionId(productId);
      setApprovalsError("");

      await adminRequest(`/api/admin/products/${productId}/reject`, {
        method: "PATCH",
        body: JSON.stringify({
          rejectionReason: trimmedReason,
        }),
      });

      setQueue((prev) => prev.filter((product) => product._id !== productId));
    } catch (err) {
      setApprovalsError(
        err instanceof Error ? err.message : "Product rejection failed.",
      );
    } finally {
      setApprovalActionId(null);
    }
  };


const handleToggleFeatured = async (product: FeaturedProduct) => {
  const isFeatured = !product.isFeatured;

  try {
    setFeaturedActionId(product._id);
    setFeaturedError("");

    await adminRequest(`/api/admin/products/${product._id}/featured`, {
      method: "PATCH",
      body: JSON.stringify({ isFeatured }),
    });

    setFeaturedProducts((prev) =>
      prev.map((item) =>
        item._id === product._id ? { ...item, isFeatured } : item,
      ),
    );
  } catch (err) {
    setFeaturedError(
      err instanceof Error ? err.message : "Failed to update featured status.",
    );
  } finally {
    setFeaturedActionId(null);
  }
};

  const handleToggleUserStatus = async (user: AdminUser) => {
    const isBlocked = user.accountStatus === "blocked";
    const action = isBlocked ? "unblock" : "block";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}'s account?`,
    );

    if (!confirmed) return;

    try {
      setUserActionId(user._id);
      setUsersError("");

      await adminRequest(`/api/admin/users/${user._id}/${action}`, {
        method: "PATCH",
      });

      setUsers((prev) =>
        prev.map((item) =>
          item._id === user._id
            ? {
                ...item,
                accountStatus: isBlocked ? "active" : "blocked",
              }
            : item,
        ),
      );
    } catch (err) {
      setUsersError(
        err instanceof Error ? err.message : `Failed to ${action} user.`,
      );
    } finally {
      setUserActionId(null);
    }
  };

  const handleUserRoleChange = async (
    user: AdminUser,
    newRole: AdminUser["role"],
  ) => {
    if (newRole === user.role) return;

    const confirmed = window.confirm(
      `Change ${user.name}'s role from ${user.role} to ${newRole}?`,
    );

    if (!confirmed) return;

    try {
      setUserActionId(user._id);
      setUsersError("");

      await adminRequest(`/api/admin/users/${user._id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: newRole }),
      });

      setUsers((prev) =>
        prev.map((item) =>
          item._id === user._id ? { ...item, role: newRole } : item,
        ),
      );
    } catch (err) {
      setUsersError(
        err instanceof Error ? err.message : "Failed to update user role.",
      );
    } finally {
      setUserActionId(null);
    }
  };

  const handleViewOrder = async (orderId: string) => {
    try {
      setOrderDetailsLoading(true);
      setOrderDetailsError("");
      setSelectedOrder(null);

      const result = await adminRequest(`/api/orders/admin/${orderId}`);

      if (!result.order) {
        throw new Error("Order details not found.");
      }

      setSelectedOrder(result.order);
    } catch (err) {
      setOrderDetailsError(
        err instanceof Error ? err.message : "Failed to load order details.",
      );
    } finally {
      setOrderDetailsLoading(false);
    }
  };
  const resetCategoryForm = () => {
    setEditingCategory(null);
    setCategoryName("");
    setCategoryDescription("");
    setCategoryError("");
    setCategoryMessage("");
  };

  const startEditingCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setCategoryDescription(category.description);
    setCategoryError("");
    setCategoryMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCategorySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setCategoryError("");
    setCategoryMessage("");

    const trimmedName = categoryName.trim();
    const trimmedDescription = categoryDescription.trim();

    if (trimmedName.length < 3 || trimmedName.length > 50) {
      setCategoryError("Category name must be between 3 and 50 characters.");
      return;
    }

    if (trimmedDescription.length < 10 || trimmedDescription.length > 300) {
      setCategoryError("Description must be between 10 and 300 characters.");
      return;
    }

    try {
      setCategorySubmitting(true);

      const isEditing = Boolean(editingCategory);

      const endpoint = isEditing
        ? `/api/categories/${editingCategory!._id}`
        : "/api/categories";

      await adminRequest(endpoint, {
        method: isEditing ? "PATCH" : "POST",
        body: JSON.stringify({
          name: trimmedName,
          description: trimmedDescription,
        }),
      });

      const result = await adminRequest("/api/categories/admin/all");

      setCategories(result.categories ?? []);
      setCategoryMessage(
        isEditing
          ? "Category updated successfully."
          : "Category created successfully.",
      );

      setEditingCategory(null);
      setCategoryName("");
      setCategoryDescription("");
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : "Category operation failed.",
      );
    } finally {
      setCategorySubmitting(false);
    }
  };

  const handleCategoryStatus = async (category: Category) => {
    const action = category.isActive ? "deactivate" : "reactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${category.name}"?`,
    );

    if (!confirmed) return;

    try {
      setCategoryActionId(category._id);
      setCategoryError("");
      setCategoryMessage("");

      await adminRequest(`/api/categories/${category._id}/${action}`, {
        method: "PATCH",
      });

      const result = await adminRequest("/api/categories/admin/all");

      setCategories(result.categories ?? []);
      setCategoryMessage(`Category ${action}d successfully.`);
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : "Category status update failed.",
      );
    } finally {
      setCategoryActionId(null);
    }
  };

  const handleApproveSellerApplication = async (userId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to approve this seller application?",
    );

    if (!confirmed) return;

    try {
      setSellerApplicationActionId(userId);

      await adminRequest(`/api/admin/seller-applications/${userId}/approve`, {
        method: "PATCH",
      });

      setSellerApplicationRefresh((prev) => prev + 1);
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Failed to approve seller application.",
      );
    } finally {
      setSellerApplicationActionId(null);
    }
  };

  const handleRejectSellerApplication = async (userId: string) => {
    const rejectionReason = window.prompt(
      "Enter the rejection reason (10–500 characters):",
    );

    if (rejectionReason === null) return;

    if (
      rejectionReason.trim().length < 10 ||
      rejectionReason.trim().length > 500
    ) {
      alert("Rejection reason must be between 10 and 500 characters.");
      return;
    }

    try {
      setSellerApplicationActionId(userId);

      await adminRequest(`/api/admin/seller-applications/${userId}/reject`, {
        method: "PATCH",
        body: JSON.stringify({
          rejectionReason: rejectionReason.trim(),
        }),
      });

      setSellerApplicationRefresh((prev) => prev + 1);
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Failed to reject seller application.",
      );
    } finally {
      setSellerApplicationActionId(null);
    }
  };
  const tabs: {
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "approvals", label: "Product Approvals", icon: ShieldCheck },
    { id: "featured", label: "Featured Products", icon: Star },
    { id: "users", label: "Users", icon: Users },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "categories", label: "Categories", icon: Tags },
    { id: "reviews", label: "Reviews", icon: ShieldCheck },
    {
      id: "seller-applications",
      label: "Seller Applications",
      icon: Users,
    },
  ];

  const pendingCount = queue.filter((item) => item.status === "pending").length;

  const monthlySales = dashboard
    ? buildMonthlySales(dashboard.monthlySales)
    : [];

  const activeCategoryCount = categories.filter(
    (category) => category.isActive,
  ).length;

  const inactiveCategoryCount = categories.length - activeCategoryCount;

  return (
    <main className="bg-[#F7F5F0] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#1D4ED8]">
            Platform Administration
          </span>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111318] mt-1">
            Admin Dashboard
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

        {loading && (
          <div className="bg-white border border-[#E3DFD7] rounded-2xl p-8 text-center">
            <p className="text-[#5A6070] font-semibold">
              Loading admin dashboard...
            </p>
          </div>
        )}

        {error && !loading && (
          <div className="bg-white border border-red-200 rounded-2xl p-6 mb-8">
            <p className="text-red-600 font-semibold">{error}</p>
          </div>
        )}

        {activeTab === "overview" && !loading && dashboard && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <div className="font-mono text-[11px] uppercase text-[#5A6070]">
                  Gross Revenue
                </div>
                <div className="text-3xl font-extrabold text-[#1D4ED8] mt-1">
                  ৳{dashboard.orders.grossRevenue.toLocaleString("en-BD")}
                </div>
                <p className="text-xs text-[#5A6070] mt-2">
                  From completed paid orders
                </p>
              </div>

              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <div className="font-mono text-[11px] uppercase text-[#5A6070]">
                  Pending Products
                </div>
                <div className="text-3xl font-extrabold text-[#F97316] mt-1">
                  {dashboard.products.pendingProducts}
                </div>
                <p className="text-xs text-[#5A6070] mt-2">
                  Awaiting moderation
                </p>
              </div>

              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <div className="font-mono text-[11px] uppercase text-[#5A6070]">
                  Registered Users
                </div>
                <div className="text-3xl font-extrabold text-[#111318] mt-1">
                  {dashboard.users.totalUsers}
                </div>
                <p className="text-xs text-[#5A6070] mt-2">
                  {dashboard.users.totalBuyers} buyers ·{" "}
                  {dashboard.users.totalSellers} sellers
                </p>
              </div>

              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <div className="font-mono text-[11px] uppercase text-[#5A6070]">
                  Seller Applications
                </div>
                <div className="text-3xl font-extrabold text-[#F97316] mt-1">
                  {dashboard.users.pendingSellerApplications}
                </div>
                <p className="text-xs text-[#5A6070] mt-2">Awaiting review</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <p className="font-mono text-[11px] uppercase text-[#5A6070]">
                  Total Products
                </p>
                <p className="text-2xl font-extrabold text-[#111318] mt-1">
                  {dashboard.products.totalProducts}
                </p>
              </div>

              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <p className="font-mono text-[11px] uppercase text-[#5A6070]">
                  Total Orders
                </p>
                <p className="text-2xl font-extrabold text-[#111318] mt-1">
                  {dashboard.orders.totalOrders}
                </p>
              </div>

              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <p className="font-mono text-[11px] uppercase text-[#5A6070]">
                  Paid Orders
                </p>
                <p className="text-2xl font-extrabold text-[#0F766E] mt-1">
                  {dashboard.orders.paidOrders}
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6 mb-8">
              <h2 className="font-bold text-lg text-[#111318] mb-1">
                Monthly Platform Revenue
              </h2>
              <p className="text-xs text-[#5A6070] mb-5">
                Revenue from completed paid orders · Last 12 months
              </p>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlySales}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#E3DFD7"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#5A6070", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#5A6070", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(value) => [
                        `৳${Number(value).toLocaleString("en-BD")}`,
                        "Revenue",
                      ]}
                    />
                    <Bar
                      dataKey="revenue"
                      fill="#1D4ED8"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6">
              <h2 className="font-bold text-lg text-[#111318] mb-4">
                Product Category Distribution
              </h2>

              {dashboard.categoryDistribution.length === 0 ? (
                <p className="text-sm text-[#5A6070]">
                  No approved products available yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {dashboard.categoryDistribution.map((category) => {
                    const percentage =
                      dashboard.products.approvedProducts > 0
                        ? (category.totalProducts /
                            dashboard.products.approvedProducts) *
                          100
                        : 0;

                    return (
                      <div key={category.categoryId || category.categoryName}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-semibold text-[#111318]">
                            {category.categoryName}
                          </span>
                          <span className="font-mono text-[#5A6070]">
                            {category.totalProducts}
                          </span>
                        </div>
                        <div className="h-2 bg-[#F7F5F0] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#0F766E] rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "approvals" && (
          <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6 overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="font-bold text-lg text-[#111318]">
                  Product Moderation Queue
                </h2>
                <p className="text-xs text-[#5A6070] mt-1">
                  Review and manage products submitted by sellers.
                </p>
              </div>

              <button
                type="button"
                disabled={approvalsLoading}
                onClick={() => setApprovalRefresh((prev) => prev + 1)}
                className="inline-flex items-center gap-2 rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] hover:border-[#111318] disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            </div>

            <div className="mb-5">
              <span className="inline-flex rounded-full bg-[#F97316]/10 px-3 py-1 text-xs font-bold text-[#F97316]">
                {queue.length} Pending Products
              </span>
            </div>

            {approvalsError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5">
                <p className="text-sm text-red-600 font-semibold">
                  {approvalsError}
                </p>
              </div>
            )}

            {approvalsLoading ? (
              <div className="py-12 flex flex-col items-center gap-3 text-[#5A6070]">
                <Loader2 className="w-6 h-6 animate-spin" />
                <p className="text-sm font-semibold">
                  Loading pending products...
                </p>
              </div>
            ) : queue.length === 0 ? (
              <div className="py-12 text-center">
                <ShieldCheck className="w-9 h-9 mx-auto text-[#0F766E] mb-3" />
                <p className="font-semibold text-[#111318]">
                  No pending products
                </p>
                <p className="text-sm text-[#5A6070] mt-1">
                  All submitted products have been reviewed.
                </p>
              </div>
            ) : (
              <table className="w-full text-sm text-left min-w-[650px]">
                <thead>
                  <tr className="border-b border-[#E3DFD7] font-mono text-xs text-[#5A6070]">
                    <th className="py-3 pr-4">Product</th>
                    <th className="py-3 pr-4">Seller ID</th>
                    <th className="py-3 pr-4">Price</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {queue.map((item) => {
                    const price = item.discountPrice ?? item.regularPrice ?? 0;

                    return (
                      <tr
                        key={item._id}
                        className="border-b border-[#E3DFD7] last:border-none"
                      >
                        <td className="py-4 pr-4">
                          <p className="font-semibold text-[#111318]">
                            {item.name}
                          </p>
                          <p className="text-[10px] text-[#5A6070] mt-1 font-mono">
                            ID: {item._id}
                          </p>
                        </td>

                        <td className="py-4 pr-4 text-[#5A6070] font-mono text-xs">
                          {item.sellerId
                            ? item.sellerId.slice(-8)
                            : "Unavailable"}
                        </td>

                        <td className="py-4 pr-4 font-mono">
                          ৳{price.toLocaleString("en-BD")}
                        </td>

                        <td className="py-4 pr-4">
                          <span className="px-2.5 py-1 rounded-full font-mono text-xs font-bold bg-[#F97316]/10 text-[#F97316]">
                            Pending
                          </span>
                        </td>

                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={approvalActionId === item._id}
                              onClick={() => handleApproveProduct(item._id)}
                              className="px-3 py-2 rounded-full bg-[#0F766E] text-white text-[11px] font-bold disabled:opacity-50"
                            >
                              {approvalActionId === item._id
                                ? "Processing..."
                                : "Approve"}
                            </button>

                            <button
                              type="button"
                              disabled={approvalActionId === item._id}
                              onClick={() => handleRejectProduct(item._id)}
                              className="px-3 py-2 rounded-full bg-[#F97316] text-white text-[11px] font-bold disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === "featured" && (
          <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="font-bold text-lg text-[#111318]">
                  Featured Products
                </h2>
                <p className="text-xs text-[#5A6070] mt-1">
                  Choose approved products to display on the homepage. Up to six
                  are displayed.
                </p>
              </div>

              <button
                type="button"
                disabled={featuredLoading}
                onClick={() => setFeaturedRefresh((prev) => prev + 1)}
                className="inline-flex items-center gap-2 rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] hover:border-[#111318] disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            </div>

            <div className="mb-5">
              <input
                type="text"
                value={featuredSearch}
                onChange={(event) => {
                  setFeaturedSearch(event.target.value);
                  setFeaturedPage(1);
                }}
                placeholder="Search approved products..."
                className="w-full max-w-md rounded-xl border border-[#E3DFD7] px-4 py-3 text-sm text-[#111318] outline-none focus:border-[#F97316]"
              />
            </div>

            {featuredError && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {featuredError}
              </div>
            )}

            {featuredLoading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#5A6070]">
                <Loader2 className="w-5 h-5 animate-spin" />
                Loading approved products...
              </div>
            ) : featuredProducts.length === 0 ? (
              <div className="py-12 text-center">
                <Star className="w-8 h-8 mx-auto mb-3 text-[#E3DFD7]" />
                <p className="font-bold text-sm text-[#111318]">
                  No approved products found
                </p>
                <p className="text-xs text-[#5A6070] mt-1">
                  Approved products will appear here for featuring.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[#E3DFD7] text-[11px] uppercase tracking-wider text-[#5A6070]">
                        <th className="py-3 pr-4">Product</th>
                        <th className="py-3 px-4">Price</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 pl-4 text-right">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {featuredProducts.map((product) => (
                        <tr
                          key={product._id}
                          className="border-b border-[#E3DFD7] last:border-0"
                        >
                          <td className="py-4 pr-4">
                            <p className="font-bold text-sm text-[#111318]">
                              {product.name}
                            </p>
                            <p className="text-[11px] text-[#5A6070] mt-1">
                              ID: {product._id}
                            </p>
                          </td>

                          <td className="py-4 px-4 whitespace-nowrap">
                            {product.discountPrice != null ? (
                              <div>
                                <p className="font-bold text-sm text-[#111318]">
                                  ৳{product.discountPrice}
                                </p>
                                {product.regularPrice != null && (
                                  <p className="text-xs text-[#9A9A9A] line-through">
                                    ৳{product.regularPrice}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p className="font-bold text-sm text-[#111318]">
                                ৳{product.regularPrice ?? 0}
                              </p>
                            )}
                          </td>

                          <td className="py-4 px-4">
                            {product.isFeatured ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold text-[#F97316]">
                                <Star className="w-3 h-3 fill-current" />
                                Featured
                              </span>
                            ) : (
                              <span className="rounded-full bg-gray-100 px-3 py-1 text-[11px] font-bold text-[#5A6070]">
                                Not featured
                              </span>
                            )}
                          </td>

                          <td className="py-4 pl-4 text-right">
                            <button
                              type="button"
                              disabled={featuredActionId === product._id}
                              onClick={() => handleToggleFeatured(product)}
                              className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition disabled:opacity-50 ${
                                product.isFeatured
                                  ? "border border-[#E3DFD7] text-[#5A6070] hover:border-red-300 hover:text-red-500"
                                  : "bg-[#F97316] text-white hover:bg-[#EA580C]"
                              }`}
                            >
                              {featuredActionId === product._id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Star
                                  className={`w-3.5 h-3.5 ${
                                    product.isFeatured ? "" : "fill-current"
                                  }`}
                                />
                              )}
                              {product.isFeatured
                                ? "Remove Feature"
                                : "Feature"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {featuredPagination && featuredPagination.totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
                    <p className="text-xs text-[#5A6070]">
                      Page {featuredPagination.currentPage} of{" "}
                      {featuredPagination.totalPages} ·{" "}
                      {featuredPagination.totalProducts} products
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!featuredPagination.hasPreviousPage}
                        onClick={() => setFeaturedPage((prev) => prev - 1)}
                        className="rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] disabled:opacity-40"
                      >
                        Previous
                      </button>

                      <button
                        type="button"
                        disabled={!featuredPagination.hasNextPage}
                        onClick={() => setFeaturedPage((prev) => prev + 1)}
                        className="rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === "users" && (
          <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="font-bold text-lg text-[#111318]">
                  User Management
                </h2>
                <p className="text-xs text-[#5A6070] mt-1">
                  Search, filter, and manage registered platform users.
                </p>
              </div>

              <button
                type="button"
                disabled={usersLoading}
                onClick={() => setUserRefresh((prev) => prev + 1)}
                className="inline-flex items-center gap-2 rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] hover:border-[#111318] disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
              <input
                type="search"
                value={userSearch}
                onChange={(event) => {
                  setUserSearch(event.target.value);
                  setUserPage(1);
                }}
                placeholder="Search by name or email..."
                className="w-full rounded-xl border border-[#E3DFD7] px-4 py-3 text-sm outline-none focus:border-[#1D4ED8]"
              />

              <select
                value={userRoleFilter}
                onChange={(event) => {
                  setUserRoleFilter(event.target.value);
                  setUserPage(1);
                }}
                className="w-full rounded-xl border border-[#E3DFD7] px-4 py-3 text-sm outline-none focus:border-[#1D4ED8] bg-white"
              >
                <option value="">All Roles</option>
                <option value="buyer">Buyer</option>
                <option value="seller">Seller</option>
                <option value="admin">Admin</option>
              </select>

              <select
                value={userStatusFilter}
                onChange={(event) => {
                  setUserStatusFilter(event.target.value);
                  setUserPage(1);
                }}
                className="w-full rounded-xl border border-[#E3DFD7] px-4 py-3 text-sm outline-none focus:border-[#1D4ED8] bg-white"
              >
                <option value="">All Account Statuses</option>
                <option value="active">Active</option>
                <option value="blocked">Blocked</option>
              </select>
            </div>

            {userPagination && (
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <p className="text-xs text-[#5A6070]">
                  {userPagination.totalUsers} registered users
                </p>

                <span className="text-xs font-mono text-[#5A6070]">
                  Page {userPagination.currentPage} of{" "}
                  {userPagination.totalPages || 1}
                </span>
              </div>
            )}

            {usersError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5">
                <p className="text-sm text-red-600 font-semibold">
                  {usersError}
                </p>
              </div>
            )}

            {usersLoading ? (
              <div className="py-12 flex flex-col items-center gap-3 text-[#5A6070]">
                <Loader2 className="w-6 h-6 animate-spin" />
                <p className="text-sm font-semibold">Loading users...</p>
              </div>
            ) : users.length === 0 ? (
              <div className="py-12 text-center">
                <Users className="w-9 h-9 mx-auto text-[#5A6070] mb-3" />
                <p className="font-semibold text-[#111318]">No users found</p>
                <p className="text-sm text-[#5A6070] mt-1">
                  Try changing your search or filters.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left min-w-[850px]">
                    <thead>
                      <tr className="border-b border-[#E3DFD7] font-mono text-xs text-[#5A6070]">
                        <th className="py-3 pr-4">User</th>
                        <th className="py-3 pr-4">Role</th>
                        <th className="py-3 pr-4">Seller Status</th>
                        <th className="py-3 pr-4">Account Status</th>
                        <th className="py-3">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {users.map((user) => {
                        const isBlocked = user.accountStatus === "blocked";
                        const isProcessing = userActionId === user._id;

                        return (
                          <tr
                            key={user._id}
                            className="border-b border-[#E3DFD7] last:border-none"
                          >
                            <td className="py-4 pr-4">
                              <p className="font-semibold text-[#111318]">
                                {user.name || "Unnamed User"}
                              </p>
                              <p className="text-xs text-[#5A6070] mt-1">
                                {user.email}
                              </p>
                              <p className="text-[10px] text-[#9A9DA5] font-mono mt-1">
                                ID: {user._id.slice(-8)}
                              </p>
                            </td>

                            <td className="py-4 pr-4">
                              <select
                                value={user.role}
                                disabled={isProcessing}
                                onChange={(event) =>
                                  handleUserRoleChange(
                                    user,
                                    event.target.value as AdminUser["role"],
                                  )
                                }
                                className="rounded-lg border border-[#E3DFD7] px-2 py-2 text-xs font-bold uppercase outline-none focus:border-[#1D4ED8] disabled:opacity-50"
                              >
                                <option value="buyer">Buyer</option>
                                <option value="seller">Seller</option>
                                <option value="admin">Admin</option>
                              </select>
                            </td>

                            <td className="py-4 pr-4">
                              <span className="text-xs text-[#5A6070] capitalize">
                                {(
                                  user.sellerStatus || "not applicable"
                                ).replace("_", " ")}
                              </span>
                            </td>

                            <td className="py-4 pr-4">
                              <span
                                className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold ${
                                  isBlocked
                                    ? "bg-[#F97316]/10 text-[#F97316]"
                                    : "bg-[#0F766E]/10 text-[#0F766E]"
                                }`}
                              >
                                {isBlocked ? "Blocked" : "Active"}
                              </span>
                            </td>

                            <td className="py-4">
                              <button
                                type="button"
                                disabled={isProcessing}
                                onClick={() => handleToggleUserStatus(user)}
                                className={`rounded-full px-3 py-2 text-[11px] font-bold text-white disabled:opacity-50 ${
                                  isBlocked
                                    ? "bg-[#0F766E] hover:bg-[#0B5F58]"
                                    : "bg-[#F97316] hover:bg-[#D95D0B]"
                                }`}
                              >
                                {isProcessing ? (
                                  <span className="inline-flex items-center gap-1">
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                    Processing
                                  </span>
                                ) : isBlocked ? (
                                  "Unblock"
                                ) : (
                                  "Block"
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {userPagination && userPagination.totalPages > 1 && (
                  <div className="flex items-center justify-between gap-3 mt-6">
                    <button
                      type="button"
                      disabled={!userPagination.hasPreviousPage || usersLoading}
                      onClick={() =>
                        setUserPage((prev) => Math.max(1, prev - 1))
                      }
                      className="rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <span className="text-xs text-[#5A6070]">
                      {userPagination.currentPage} / {userPagination.totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={!userPagination.hasNextPage || usersLoading}
                      onClick={() => setUserPage((prev) => prev + 1)}
                      className="rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="font-bold text-lg text-[#111318]">
                    Platform Orders
                  </h2>
                  <p className="text-xs text-[#5A6070] mt-1">
                    Monitor customer orders and payment statuses.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={ordersLoading}
                  onClick={() => setOrderRefresh((prev) => prev + 1)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] hover:border-[#111318] disabled:opacity-50"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
                <select
                  value={orderStatusFilter}
                  onChange={(event) => {
                    setOrderStatusFilter(event.target.value);
                    setOrderPage(1);
                  }}
                  className="w-full rounded-xl border border-[#E3DFD7] px-4 py-3 text-sm outline-none focus:border-[#1D4ED8] bg-white"
                >
                  <option value="">All Order Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                </select>

                <select
                  value={paymentStatusFilter}
                  onChange={(event) => {
                    setPaymentStatusFilter(event.target.value);
                    setOrderPage(1);
                  }}
                  className="w-full rounded-xl border border-[#E3DFD7] px-4 py-3 text-sm outline-none focus:border-[#1D4ED8] bg-white"
                >
                  <option value="">All Payment Statuses</option>
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                </select>
              </div>

              {orderPagination && (
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <p className="text-xs text-[#5A6070]">
                    {orderPagination.totalOrders} total orders
                  </p>

                  <span className="text-xs font-mono text-[#5A6070]">
                    Page {orderPagination.currentPage} of{" "}
                    {orderPagination.totalPages || 1}
                  </span>
                </div>
              )}

              {ordersError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5">
                  <p className="text-sm text-red-600 font-semibold">
                    {ordersError}
                  </p>
                </div>
              )}

              {ordersLoading ? (
                <div className="py-12 flex flex-col items-center gap-3 text-[#5A6070]">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <p className="text-sm font-semibold">Loading orders...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="py-12 text-center">
                  <ShoppingCart className="w-9 h-9 mx-auto text-[#5A6070] mb-3" />
                  <p className="font-semibold text-[#111318]">
                    No orders found
                  </p>
                  <p className="text-sm text-[#5A6070] mt-1">
                    Try changing your filters or check again later.
                  </p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left min-w-[850px]">
                      <thead>
                        <tr className="border-b border-[#E3DFD7] font-mono text-xs text-[#5A6070]">
                          <th className="py-3 pr-4">Order</th>
                          <th className="py-3 pr-4">Buyer ID</th>
                          <th className="py-3 pr-4">Items</th>
                          <th className="py-3 pr-4">Total</th>
                          <th className="py-3 pr-4">Payment</th>
                          <th className="py-3 pr-4">Order Status</th>
                          <th className="py-3">Details</th>
                        </tr>
                      </thead>

                      <tbody>
                        {orders.map((order) => (
                          <tr
                            key={order._id}
                            className="border-b border-[#E3DFD7] last:border-none"
                          >
                            <td className="py-4 pr-4">
                              <p className="font-semibold text-[#111318]">
                                #{order._id.slice(-8)}
                              </p>
                              <p className="text-[10px] text-[#9A9DA5] font-mono mt-1">
                                {new Date(order.createdAt).toLocaleDateString(
                                  "en-BD",
                                )}
                              </p>
                            </td>

                            <td className="py-4 pr-4 font-mono text-xs text-[#5A6070]">
                              {order.buyerId?.slice(-8) || "Unavailable"}
                            </td>

                            <td className="py-4 pr-4 font-semibold text-[#111318]">
                              {order.items?.length ?? 0}
                            </td>

                            <td className="py-4 pr-4 font-mono font-bold text-[#111318]">
                              ৳
                              {Number(order.totalAmount).toLocaleString(
                                "en-BD",
                              )}
                            </td>

                            <td className="py-4 pr-4">
                              <span
                                className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold ${
                                  order.paymentStatus === "paid"
                                    ? "bg-[#0F766E]/10 text-[#0F766E]"
                                    : "bg-[#F97316]/10 text-[#F97316]"
                                }`}
                              >
                                {order.paymentStatus}
                              </span>
                            </td>

                            <td className="py-4 pr-4">
                              <span
                                className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold ${
                                  order.orderStatus === "completed"
                                    ? "bg-[#0F766E]/10 text-[#0F766E]"
                                    : "bg-[#F97316]/10 text-[#F97316]"
                                }`}
                              >
                                {order.orderStatus}
                              </span>
                            </td>

                            <td className="py-4">
                              <button
                                type="button"
                                disabled={orderDetailsLoading}
                                onClick={() => handleViewOrder(order._id)}
                                className="rounded-full border border-[#E3DFD7] px-3 py-2 text-[11px] font-bold text-[#111318] hover:border-[#1D4ED8] disabled:opacity-50"
                              >
                                View Details
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {orderPagination && orderPagination.totalPages > 1 && (
                    <div className="flex items-center justify-between gap-3 mt-6">
                      <button
                        type="button"
                        disabled={
                          !orderPagination.hasPreviousPage || ordersLoading
                        }
                        onClick={() =>
                          setOrderPage((prev) => Math.max(1, prev - 1))
                        }
                        className="rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] disabled:opacity-40"
                      >
                        Previous
                      </button>

                      <span className="text-xs text-[#5A6070]">
                        {orderPagination.currentPage} /{" "}
                        {orderPagination.totalPages}
                      </span>

                      <button
                        type="button"
                        disabled={!orderPagination.hasNextPage || ordersLoading}
                        onClick={() => setOrderPage((prev) => prev + 1)}
                        className="rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {orderDetailsError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <p className="text-sm text-red-600 font-semibold">
                  {orderDetailsError}
                </p>
              </div>
            )}

            {orderDetailsLoading && (
              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-6 flex items-center gap-3 text-[#5A6070]">
                <Loader2 className="w-5 h-5 animate-spin" />
                <p className="text-sm font-semibold">
                  Loading order details...
                </p>
              </div>
            )}

            {selectedOrder && (
              <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
                  <div>
                    <h2 className="font-bold text-lg text-[#111318]">
                      Order Details
                    </h2>
                    <p className="text-xs font-mono text-[#5A6070] mt-1">
                      ID: {selectedOrder._id}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E3DFD7] px-3 py-2 text-xs font-bold text-[#111318] hover:border-[#111318]"
                  >
                    <X className="w-3.5 h-3.5" />
                    Close
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="rounded-xl bg-[#F7F5F0] p-4">
                    <p className="text-[10px] font-mono uppercase text-[#5A6070]">
                      Buyer ID
                    </p>
                    <p className="text-sm font-bold text-[#111318] mt-1 break-all">
                      {selectedOrder.buyerId}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F7F5F0] p-4">
                    <p className="text-[10px] font-mono uppercase text-[#5A6070]">
                      Payment Status
                    </p>
                    <p className="text-sm font-bold text-[#111318] mt-1 capitalize">
                      {selectedOrder.paymentStatus}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F7F5F0] p-4">
                    <p className="text-[10px] font-mono uppercase text-[#5A6070]">
                      Order Status
                    </p>
                    <p className="text-sm font-bold text-[#111318] mt-1 capitalize">
                      {selectedOrder.orderStatus}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F7F5F0] p-4">
                    <p className="text-[10px] font-mono uppercase text-[#5A6070]">
                      Payment ID
                    </p>
                    <p className="text-sm font-bold text-[#111318] mt-1 break-all">
                      {selectedOrder.paymentId || "Not available"}
                    </p>
                  </div>
                </div>

                <h3 className="font-bold text-sm text-[#111318] mb-3">
                  Purchased Products
                </h3>

                {!selectedOrder.items?.length ? (
                  <p className="text-sm text-[#5A6070]">
                    No products found in this order.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left min-w-[600px]">
                      <thead>
                        <tr className="border-b border-[#E3DFD7] font-mono text-xs text-[#5A6070]">
                          <th className="py-3 pr-4">Product</th>
                          <th className="py-3 pr-4">Unit Price</th>
                          <th className="py-3 pr-4">Quantity</th>
                          <th className="py-3">Subtotal</th>
                        </tr>
                      </thead>

                      <tbody>
                        {selectedOrder.items.map((item, index) => (
                          <tr
                            key={`${item.productId}-${index}`}
                            className="border-b border-[#E3DFD7] last:border-none"
                          >
                            <td className="py-4 pr-4">
                              <p className="font-semibold text-[#111318]">
                                {item.productName}
                              </p>
                              <p className="text-[10px] font-mono text-[#9A9DA5] mt-1">
                                {item.productId}
                              </p>
                            </td>

                            <td className="py-4 pr-4 font-mono">
                              ৳{Number(item.unitPrice).toLocaleString("en-BD")}
                            </td>

                            <td className="py-4 pr-4 font-mono">
                              {item.quantity}
                            </td>

                            <td className="py-4 font-mono font-bold text-[#111318]">
                              ৳{Number(item.subtotal).toLocaleString("en-BD")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="flex justify-end mt-5 pt-5 border-t border-[#E3DFD7]">
                  <div className="text-right">
                    <p className="text-xs text-[#5A6070]">Order Total</p>
                    <p className="text-2xl font-extrabold text-[#1D4ED8] mt-1">
                      ৳
                      {Number(selectedOrder.totalAmount).toLocaleString(
                        "en-BD",
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "categories" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <p className="text-xs font-mono uppercase text-[#5A6070]">
                  Total Categories
                </p>
                <p className="text-3xl font-extrabold text-[#111318] mt-1">
                  {categories.length}
                </p>
              </div>

              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <p className="text-xs font-mono uppercase text-[#5A6070]">
                  Active
                </p>
                <p className="text-3xl font-extrabold text-[#0F766E] mt-1">
                  {activeCategoryCount}
                </p>
              </div>

              <div className="bg-white border border-[#E3DFD7] rounded-2xl p-5">
                <p className="text-xs font-mono uppercase text-[#5A6070]">
                  Inactive
                </p>
                <p className="text-3xl font-extrabold text-[#F97316] mt-1">
                  {inactiveCategoryCount}
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="font-bold text-lg text-[#111318]">
                    {editingCategory ? "Edit Category" : "Create Category"}
                  </h2>
                  <p className="text-xs text-[#5A6070] mt-1">
                    {editingCategory
                      ? "Update the category information."
                      : "Add a new category to PixelMart."}
                  </p>
                </div>

                {editingCategory && (
                  <button
                    type="button"
                    onClick={resetCategoryForm}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#5A6070] hover:text-[#111318]"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                )}
              </div>

              <form onSubmit={handleCategorySubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="categoryName"
                    className="block text-xs font-bold text-[#111318] mb-2"
                  >
                    Category Name
                  </label>
                  <input
                    id="categoryName"
                    type="text"
                    value={categoryName}
                    onChange={(event) => setCategoryName(event.target.value)}
                    placeholder="e.g. JavaScript Templates"
                    minLength={3}
                    maxLength={50}
                    required
                    className="w-full rounded-xl border border-[#E3DFD7] px-4 py-3 text-sm outline-none focus:border-[#1D4ED8]"
                  />
                  <p className="text-[11px] text-[#5A6070] mt-1">
                    3–50 characters
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="categoryDescription"
                    className="block text-xs font-bold text-[#111318] mb-2"
                  >
                    Description
                  </label>
                  <textarea
                    id="categoryDescription"
                    value={categoryDescription}
                    onChange={(event) =>
                      setCategoryDescription(event.target.value)
                    }
                    placeholder="Describe the products that belong to this category..."
                    minLength={10}
                    maxLength={300}
                    rows={3}
                    required
                    className="w-full rounded-xl border border-[#E3DFD7] px-4 py-3 text-sm outline-none resize-y focus:border-[#1D4ED8]"
                  />
                  <p className="text-[11px] text-[#5A6070] mt-1">
                    10–300 characters
                  </p>
                </div>

                {categoryError && (
                  <p className="text-sm text-red-600 font-semibold">
                    {categoryError}
                  </p>
                )}

                {categoryMessage && (
                  <p className="text-sm text-[#0F766E] font-semibold">
                    {categoryMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={categorySubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111318] px-5 py-3 text-xs font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-50 transition"
                >
                  {categorySubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : editingCategory ? (
                    <Pencil className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  {categorySubmitting
                    ? "Saving..."
                    : editingCategory
                      ? "Update Category"
                      : "Create Category"}
                </button>
              </form>
            </div>

            <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="font-bold text-lg text-[#111318]">
                    All Categories
                  </h2>
                  <p className="text-xs text-[#5A6070] mt-1">
                    Manage active and inactive categories.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("categories")}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] hover:border-[#111318]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh
                </button>
              </div>

              {categoriesLoading ? (
                <div className="py-12 flex flex-col items-center gap-3 text-[#5A6070]">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <p className="text-sm font-semibold">Loading categories...</p>
                </div>
              ) : categoryError && categories.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-red-600 font-semibold">
                    {categoryError}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryError("");
                      setActiveTab("overview");
                      setTimeout(() => setActiveTab("categories"), 0);
                    }}
                    className="mt-3 text-xs font-bold text-[#1D4ED8]"
                  >
                    Try again
                  </button>
                </div>
              ) : categories.length === 0 ? (
                <div className="py-12 text-center">
                  <Tags className="w-8 h-8 mx-auto text-[#5A6070] mb-3" />
                  <p className="font-semibold text-[#111318]">
                    No categories found
                  </p>
                  <p className="text-sm text-[#5A6070] mt-1">
                    Create your first category above.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-sm text-left">
                    <thead>
                      <tr className="border-b border-[#E3DFD7] font-mono text-xs text-[#5A6070]">
                        <th className="py-3 pr-4">Category</th>
                        <th className="py-3 pr-4">Slug</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((category) => (
                        <tr
                          key={category._id}
                          className="border-b border-[#E3DFD7] last:border-none"
                        >
                          <td className="py-4 pr-4">
                            <p className="font-bold text-[#111318]">
                              {category.name}
                            </p>
                            <p className="text-xs text-[#5A6070] mt-1 max-w-sm">
                              {category.description}
                            </p>
                          </td>

                          <td className="py-4 pr-4 font-mono text-xs text-[#5A6070]">
                            {category.slug}
                          </td>

                          <td className="py-4 pr-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold ${
                                category.isActive
                                  ? "bg-[#0F766E]/10 text-[#0F766E]"
                                  : "bg-[#F97316]/10 text-[#F97316]"
                              }`}
                            >
                              {category.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="py-4">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => startEditingCategory(category)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#E3DFD7] px-3 py-2 text-[11px] font-bold text-[#111318] hover:border-[#1D4ED8]"
                              >
                                <Pencil className="w-3 h-3" />
                                Edit
                              </button>

                              <button
                                type="button"
                                disabled={categoryActionId === category._id}
                                onClick={() => handleCategoryStatus(category)}
                                className={`inline-flex items-center gap-1 rounded-full px-3 py-2 text-[11px] font-bold text-white disabled:opacity-50 ${
                                  category.isActive
                                    ? "bg-[#F97316] hover:bg-[#D95D0B]"
                                    : "bg-[#0F766E] hover:bg-[#0B5F58]"
                                }`}
                              >
                                {categoryActionId === category._id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Power className="w-3 h-3" />
                                )}
                                {category.isActive
                                  ? "Deactivate"
                                  : "Reactivate"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="font-bold text-lg text-[#111318]">
                  Review Moderation
                </h2>
                <p className="text-xs text-[#5A6070] mt-1">
                  Review customer feedback and manage review visibility.
                </p>
              </div>

              <button
                type="button"
                disabled={reviewsLoading}
                onClick={() => setReviewRefresh((prev) => prev + 1)}
                className="inline-flex items-center gap-2 rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] hover:border-[#111318] disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
              <button
                type="button"
                onClick={() => {
                  setReviewStatusFilter("all");
                  setReviewPage(1);
                }}
                className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                  reviewStatusFilter === "all"
                    ? "bg-[#111318] text-white border-[#111318]"
                    : "border-[#E3DFD7] text-[#111318]"
                }`}
              >
                All Reviews
              </button>

              <button
                type="button"
                onClick={() => {
                  setReviewStatusFilter("visible");
                  setReviewPage(1);
                }}
                className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                  reviewStatusFilter === "visible"
                    ? "bg-[#0F766E] text-white border-[#0F766E]"
                    : "border-[#E3DFD7] text-[#111318]"
                }`}
              >
                Visible
              </button>

              <button
                type="button"
                onClick={() => {
                  setReviewStatusFilter("hidden");
                  setReviewPage(1);
                }}
                className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                  reviewStatusFilter === "hidden"
                    ? "bg-[#F97316] text-white border-[#F97316]"
                    : "border-[#E3DFD7] text-[#111318]"
                }`}
              >
                Hidden
              </button>
            </div>

            {reviewPagination && (
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <p className="text-xs text-[#5A6070]">
                  {reviewPagination.totalReviews} reviews found
                </p>

                <span className="text-xs font-mono text-[#5A6070]">
                  Page {reviewPagination.currentPage} of{" "}
                  {reviewPagination.totalPages || 1}
                </span>
              </div>
            )}

            {reviewsError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5">
                <p className="text-sm text-red-600 font-semibold">
                  {reviewsError}
                </p>
              </div>
            )}

            {reviewsLoading ? (
              <div className="py-12 flex flex-col items-center gap-3 text-[#5A6070]">
                <Loader2 className="w-6 h-6 animate-spin" />
                <p className="text-sm font-semibold">Loading reviews...</p>
              </div>
            ) : reviews.length === 0 ? (
              <div className="py-12 text-center">
                <ShieldCheck className="w-9 h-9 mx-auto text-[#5A6070] mb-3" />
                <p className="font-semibold text-[#111318]">No reviews found</p>
                <p className="text-sm text-[#5A6070] mt-1">
                  There are no reviews matching this filter.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {reviews.map((review) => {
                    const isProcessing = reviewActionId === review._id;

                    return (
                      <div
                        key={review._id}
                        className="border border-[#E3DFD7] rounded-2xl p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                          <div>
                            <p className="font-bold text-[#111318]">
                              {review.product?.name || "Unknown Product"}
                            </p>

                            <p className="text-xs text-[#5A6070] mt-1">
                              By {review.buyer?.name || "Unknown Buyer"}
                              {review.buyer?.email
                                ? ` · ${review.buyer.email}`
                                : ""}
                            </p>

                            <p className="text-[10px] text-[#9A9DA5] font-mono mt-1">
                              Review ID: {review._id}
                            </p>
                          </div>

                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold ${
                              review.isHidden
                                ? "bg-[#F97316]/10 text-[#F97316]"
                                : "bg-[#0F766E]/10 text-[#0F766E]"
                            }`}
                          >
                            {review.isHidden ? "Hidden" : "Visible"}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 mb-3">
                          {Array.from({ length: 5 }, (_, index) => (
                            <span
                              key={index}
                              className={
                                index < review.rating
                                  ? "text-[#F97316]"
                                  : "text-[#E3DFD7]"
                              }
                            >
                              ★
                            </span>
                          ))}

                          <span className="text-xs font-bold text-[#111318] ml-1">
                            {review.rating}/5
                          </span>
                        </div>

                        <p className="text-sm text-[#5A6070] leading-relaxed whitespace-pre-wrap break-words">
                          {review.comment}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-[#E3DFD7]">
                          <p className="text-[11px] text-[#9A9DA5]">
                            Submitted:{" "}
                            {new Date(review.createdAt).toLocaleDateString(
                              "en-BD",
                            )}
                          </p>

                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => handleReviewVisibility(review)}
                            className={`rounded-full px-4 py-2 text-[11px] font-bold text-white disabled:opacity-50 ${
                              review.isHidden
                                ? "bg-[#0F766E] hover:bg-[#0B5F58]"
                                : "bg-[#F97316] hover:bg-[#D95D0B]"
                            }`}
                          >
                            {isProcessing ? (
                              <span className="inline-flex items-center gap-2">
                                <Loader2 className="w-3 h-3 animate-spin" />
                                Processing...
                              </span>
                            ) : review.isHidden ? (
                              "Restore Review"
                            ) : (
                              "Hide Review"
                            )}
                          </button>
                        </div>

                        {review.isHidden && review.moderationReason && (
                          <div className="mt-4 rounded-xl bg-[#F7F5F0] p-3">
                            <p className="text-[10px] font-mono uppercase text-[#5A6070] mb-1">
                              Moderation Reason
                            </p>
                            <p className="text-xs text-[#111318]">
                              {review.moderationReason}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {reviewPagination && reviewPagination.totalPages > 1 && (
                  <div className="flex items-center justify-between gap-3 mt-6">
                    <button
                      type="button"
                      disabled={reviewPage <= 1 || reviewsLoading}
                      onClick={() =>
                        setReviewPage((prev) => Math.max(1, prev - 1))
                      }
                      className="rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <span className="text-xs text-[#5A6070]">
                      {reviewPagination.currentPage} /{" "}
                      {reviewPagination.totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={
                        reviewPage >= reviewPagination.totalPages ||
                        reviewsLoading
                      }
                      onClick={() => setReviewPage((prev) => prev + 1)}
                      className="rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === "seller-applications" && (
          <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="font-bold text-lg text-[#111318]">
                  Seller Applications
                </h2>
                <p className="text-xs text-[#5A6070] mt-1">
                  Review applications from users who want to become sellers.
                </p>
              </div>

              <button
                type="button"
                disabled={sellerApplicationsLoading}
                onClick={() => setSellerApplicationRefresh((prev) => prev + 1)}
                className="inline-flex items-center gap-2 rounded-full border border-[#E3DFD7] px-4 py-2 text-xs font-bold text-[#111318] hover:border-[#111318] disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            </div>

            <div className="mb-5">
              <span className="inline-flex rounded-full bg-[#F97316]/10 px-3 py-1 text-xs font-bold text-[#F97316]">
                {sellerApplications.length} Pending Applications
              </span>
            </div>

            {sellerApplicationsError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5">
                <p className="text-sm text-red-600 font-semibold">
                  {sellerApplicationsError}
                </p>
              </div>
            )}

            {sellerApplicationsLoading ? (
              <div className="py-12 flex flex-col items-center gap-3 text-[#5A6070]">
                <Loader2 className="w-6 h-6 animate-spin" />
                <p className="text-sm font-semibold">
                  Loading seller applications...
                </p>
              </div>
            ) : sellerApplications.length === 0 ? (
              <div className="py-12 text-center">
                <Users className="w-9 h-9 mx-auto text-[#0F766E] mb-3" />
                <p className="font-semibold text-[#111318]">
                  No pending applications
                </p>
                <p className="text-sm text-[#5A6070] mt-1">
                  There are no seller applications waiting for review.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {sellerApplications.map((application) => {
                  const isProcessing =
                    sellerApplicationActionId === application._id;

                  return (
                    <div
                      key={application._id}
                      className="border border-[#E3DFD7] rounded-2xl p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                        <div>
                          <h3 className="font-bold text-lg text-[#111318]">
                            {application.sellerApplication.businessName}
                          </h3>
                          <p className="text-sm text-[#5A6070] mt-1">
                            Applicant: {application.name || "Unnamed User"}
                          </p>
                          <p className="text-[10px] text-[#9A9DA5] font-mono mt-1">
                            User ID: {application._id}
                          </p>
                        </div>

                        <span className="inline-flex rounded-full px-3 py-1 text-[11px] font-bold bg-[#F97316]/10 text-[#F97316]">
                          Pending
                        </span>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <p className="text-[10px] font-mono uppercase text-[#5A6070] mb-1">
                            Business Description
                          </p>
                          <p className="text-sm text-[#111318] leading-relaxed whitespace-pre-wrap break-words">
                            {application.sellerApplication.description}
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#F7F5F0] p-4">
                          <p className="text-[10px] font-mono uppercase text-[#5A6070] mb-1">
                            Reason for Becoming a Seller
                          </p>
                          <p className="text-sm text-[#111318] leading-relaxed whitespace-pre-wrap break-words">
                            {application.sellerApplication.reason}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-[#E3DFD7]">
                        <p className="text-[11px] text-[#9A9DA5]">
                          Applied:{" "}
                          {new Date(
                            application.sellerApplication.appliedAt,
                          ).toLocaleDateString("en-BD")}
                        </p>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() =>
                              handleApproveSellerApplication(application._id)
                            }
                            className="rounded-full px-4 py-2 text-[11px] font-bold text-white bg-[#0F766E] hover:bg-[#0B5F58] disabled:opacity-50"
                          >
                            {isProcessing ? (
                              <span className="inline-flex items-center gap-2">
                                <Loader2 className="w-3 h-3 animate-spin" />
                                Processing...
                              </span>
                            ) : (
                              "Approve"
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() =>
                              handleRejectSellerApplication(application._id)
                            }
                            className="rounded-full px-4 py-2 text-[11px] font-bold text-white bg-[#F97316] hover:bg-[#D95D0B] disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
