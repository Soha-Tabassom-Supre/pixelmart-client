"use client";

import {
  useState,
  useEffect,
  useCallback,
  Suspense,
  type FormEvent,
} from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Loader2,
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  ShieldCheck,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface CheckoutItem {
  _id: string;
  name: string;
  fileType: string;
  price: number;
  discountPrice?: number | null;
  quantity: number;
}

interface ProductApiResponse {
  success?: boolean;
  message?: string;
  product?: {
    _id: string;
    name: string;
    regularPrice: number;
    discountPrice?: number | null;
    fileType?: string;
  };
  data?: unknown;
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const productId = searchParams.get("product");
  const pendingOrderStorageKey = `pixelmart-pending-order-${productId || "cart"}`;
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const [items, setItems] = useState<CheckoutItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postcode, setPostcode] = useState("");
  const [country, setCountry] = useState("Bangladesh");

  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
 

  const getToken = useCallback(async () => {
    const tokenResult = await authClient.token();
    return tokenResult.data?.token;
  }, []);

  useEffect(() => {
    if (session?.user) {
      setFullName(session.user.name ?? "");
      setEmail(session.user.email ?? "");
    }
  }, [session?.user]);

  useEffect(() => {
    if (sessionLoading) return;

    if (!session?.user) {
      setLoading(false);
      setPaymentError("Please log in as a buyer to continue.");
      return;
    }

    const user = session.user as typeof session.user & {
      role?: string;
    };

    if (user.role !== "buyer") {
      setLoading(false);
      setPaymentError("Only buyer accounts can make purchases.");
      return;
    }

    let cancelled = false;

    const loadCheckoutItems = async () => {
      setLoading(true);
      setPaymentError(null);

      try {
        const token = await getToken();

        if (!token) {
          throw new Error("Authentication required. Please log in again.");
        }

        let loadedItems: CheckoutItem[] = [];

        if (productId) {
          const response = await fetch(`${API_URL}/api/products/${productId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          });

          const data: ProductApiResponse = await response.json();

          if (!response.ok) {
            throw new Error(data.message || "Unable to load this product.");
          }

          const product = (data.product ??
            (data.data as ProductApiResponse | undefined)?.product ??
            data.data ??
            data) as ProductApiResponse["product"];

          if (
            !product ||
            !product._id ||
            typeof product.regularPrice !== "number"
          ) {
            throw new Error("Invalid product information received.");
          }

          loadedItems = [
            {
              _id: product._id,
              name: product.name,
              fileType: product.fileType ?? "Digital Product",
              price: product.regularPrice,
              discountPrice: product.discountPrice,
              quantity: 1,
            },
          ];
        } else {
          const response = await fetch(`${API_URL}/api/cart`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || "Unable to load your cart.");
          }

          loadedItems = (data.items ?? [])
            .filter(
              (item: {
                available: boolean;
                product: {
                  _id: string;
                  name: string;
                  regularPrice: number;
                } | null;
              }) => item.available && item.product,
            )
            .map(
              (item: {
                quantity: number;
                product: {
                  _id: string;
                  name: string;
                  regularPrice: number;
                  discountPrice?: number | null;
                  fileType?: string;
                };
              }) => ({
                _id: item.product._id,
                name: item.product.name,
                fileType: item.product.fileType ?? "Digital Product",
                price: item.product.regularPrice,
                discountPrice: item.product.discountPrice,
                quantity: item.quantity,
              }),
            );
        }

        if (!cancelled) {
          setItems(loadedItems);

          if (loadedItems.length === 0) {
            setPaymentError(
              productId
                ? "This product is unavailable."
                : "Your cart is empty.",
            );
          }
        }
      } catch (error) {
        if (!cancelled) {
          setPaymentError(
            error instanceof Error
              ? error.message
              : "Failed to load checkout items.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadCheckoutItems();

    return () => {
      cancelled = true;
    };
  }, [sessionLoading, session?.user, productId, getToken]);

  const subtotal = items.reduce((sum, item) => {
    const price =
      item.discountPrice != null && item.discountPrice < item.price
        ? item.discountPrice
        : item.price;

    return sum + price * item.quantity;
  }, 0);

  const handleCheckout = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPaymentError(null);

    if (items.length === 0) {
      setPaymentError("There are no items to checkout.");
      return;
    }

    if (subtotal < 10) {
      setPaymentError("The minimum payment amount is ৳10.");
      return;
    }

    if (
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !postcode.trim() ||
      !country.trim()
    ) {
      setPaymentError("Please complete all billing details.");
      return;
    }

    setProcessing(true);

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("Authentication required. Please log in again.");
      }
      

      let orderId = sessionStorage.getItem(pendingOrderStorageKey);

      if (orderId) {
        const existingOrderResponse = await fetch(
          `${API_URL}/api/orders/my-orders/${orderId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (existingOrderResponse.status === 404) {
          sessionStorage.removeItem(pendingOrderStorageKey);
          orderId = null;
        } else {
          const existingOrderData = await existingOrderResponse.json();

          if (!existingOrderResponse.ok) {
            throw new Error(
              existingOrderData.message ||
                "Could not verify your previous order.",
            );
          }

          const existingOrder = existingOrderData.order;

          if (
            existingOrder.orderStatus === "pending" &&
            existingOrder.paymentStatus === "unpaid"
          ) {
            orderId = existingOrder._id;
          } else {
            sessionStorage.removeItem(pendingOrderStorageKey);
            orderId = null;
          }
        }
      }

      if (!orderId) {
        const orderResponse = await fetch(`${API_URL}/api/orders`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(productId ? { productId } : {}),
        });

        const orderData = await orderResponse.json();

        if (!orderResponse.ok) {
          throw new Error(orderData.message || "Failed to create your order.");
        }

        const createdOrderId = orderData.orderId ?? orderData.order?._id;

        if (!createdOrderId) {
          throw new Error("Order was created, but its ID was not returned.");
        }

        orderId = createdOrderId;
        sessionStorage.setItem(pendingOrderStorageKey, createdOrderId);
      }

      const paymentResponse = await fetch(`${API_URL}/api/payments/initiate`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId,
          customer: {
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim(),
            postcode: postcode.trim(),
            country: country.trim(),
          },
        }),
      });

      const paymentData = await paymentResponse.json();

      if (!paymentResponse.ok) {
        throw new Error(paymentData.message || "Failed to initiate payment.");
      }

      if (!paymentData.gatewayUrl) {
        throw new Error("Payment gateway URL was not returned.");
      }

      window.location.href = paymentData.gatewayUrl;
    } catch (error) {
      setPaymentError(
        error instanceof Error
          ? error.message
          : "Something went wrong during checkout.",
      );
      setProcessing(false);
    }
  };

  if (loading || sessionLoading) {
    return (
      <main className="min-h-screen bg-[#F7F5F0] flex items-center justify-center">
        <div className="flex items-center gap-2 font-mono text-xs text-[#5A6070]">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading checkout...
        </div>
      </main>
    );
  }

  return (
    <main className="bg-[#F7F5F0] min-h-screen py-10 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[#5A6070] hover:text-[#111318] transition mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Marketplace
        </Link>

        <div className="mb-8">
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#1D4ED8]">
            Secure Checkout
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111318] mt-1">
            Complete your order
          </h1>
        </div>

        <form
          onSubmit={handleCheckout}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-white border border-[#E3DFD7] rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="font-bold text-lg text-[#111318] mb-5">
                1. Billing &amp; Receipt Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A6070]" />
                    <input
                      type="text"
                      value={fullName}
                      readOnly
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#5A6070]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5">
                    Receipt Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A6070]" />
                    <input
                      type="email"
                      value={email}
                      readOnly
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#5A6070]"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="checkout-phone"
                  className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5"
                >
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A6070]" />
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    minLength={7}
                    maxLength={20}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318] focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="checkout-address"
                  className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5"
                >
                  Street Address
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3.5 top-3 text-[#5A6070]" />
                  <input
                    id="checkout-address"
                    type="text"
                    required
                    maxLength={50}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House, road, area"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318] focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5"
                  >
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    maxLength={50}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Dhaka"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318] focus:bg-white transition"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-postcode"
                    className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5"
                  >
                    Postcode
                  </label>
                  <input
                    id="checkout-postcode"
                    type="text"
                    required
                    maxLength={30}
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    placeholder="1200"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318] focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="checkout-country"
                  className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5"
                >
                  Country / Region
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-[#5A6070] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="checkout-country"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318]"
                  >
                    <option value="Bangladesh">Bangladesh</option>
                    <option value="United States">United States</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Canada">Canada</option>
                    <option value="India">India</option>
                  </select>
                </div>
              </div>
            </section>

            <section className="bg-white border border-[#E3DFD7] rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="font-bold text-lg text-[#111318] mb-5">
                2. Payment Method
              </h2>

              <div className="rounded-2xl p-5 border-2 border-[#0F766E] bg-[#0F766E]/5">
                <div className="flex items-center justify-between mb-2">
                  <ShieldCheck className="w-6 h-6 text-[#0F766E]" />
                  <CheckCircle2 className="w-5 h-5 text-[#0F766E]" />
                </div>
                <div className="font-bold text-sm text-[#111318]">
                  SSLCommerz
                </div>
                <p className="text-xs text-[#5A6070] mt-1">
                  bKash, Nagad, Rocket, Visa, Mastercard &amp; local BD banks.
                </p>
              </div>
            </section>
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white border border-[#E3DFD7] rounded-3xl p-6 sm:p-7 shadow-sm space-y-5">
              <h2 className="font-bold text-lg text-[#111318]">
                Order Summary
              </h2>

              {items.length > 0 ? (
                <ul className="divide-y divide-[#E3DFD7]">
                  {items.map((item) => {
                    const price =
                      item.discountPrice != null &&
                      item.discountPrice < item.price
                        ? item.discountPrice
                        : item.price;

                    return (
                      <li
                        key={item._id}
                        className="py-3 first:pt-0 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-[#111318] truncate">
                            {item.name}
                          </div>
                          <div className="font-mono text-[11px] text-[#5A6070]">
                            {item.fileType} · Qty: {item.quantity}
                          </div>
                        </div>
                        <span className="font-mono font-bold text-sm text-[#111318] shrink-0">
                          ৳{(price * item.quantity).toFixed(2)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-[#5A6070]">
                  No checkout items available.
                </p>
              )}

              <div className="space-y-2 text-sm pt-3 border-t border-[#E3DFD7]">
                <div className="flex justify-between text-[#5A6070]">
                  <span>Subtotal</span>
                  <span className="font-mono">৳{subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between font-extrabold text-lg text-[#111318] pt-3 border-t border-[#E3DFD7]">
                  <span>Total Due</span>
                  <span className="font-mono">৳{subtotal.toFixed(2)}</span>
                </div>
              </div>

              {paymentError && (
                <p className="text-xs font-semibold text-[#F97316] bg-[#F97316]/10 rounded-xl px-3 py-2">
                  {paymentError}
                </p>
              )}

              <button
                type="submit"
                disabled={processing || items.length === 0 || subtotal < 10}
                className="w-full py-3.5 rounded-full bg-[#F97316] text-white text-sm font-bold hover:opacity-95 disabled:opacity-60 transition inline-flex items-center justify-center gap-2"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Pay ৳{subtotal.toFixed(2)} with SSLCommerz</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 font-mono text-[10px] text-[#5A6070]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E]" />
                <span>Secure payment · Instant download after payment</span>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F7F5F0] flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
        </main>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
