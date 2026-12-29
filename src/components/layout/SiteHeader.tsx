"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar, { type NavbarUser } from "@/components/layout/Navbar";
import CartDrawer from "@/components/cart/CartDrawer";
import type { ProductItem } from "@/components/products/ProductCard";
import { authClient } from "@/lib/auth-client";
import AICuratorDrawer from "@/components/layout/AICuratorDrawer";
const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string;
}

interface CartApiItem {
  productId: string;
  quantity: number;
  available: boolean;
  product: {
    _id: string;
    name: string;
    thumbnail?: {
      url?: string;
    } | null;
    regularPrice: number;
    discountPrice?: number;
  } | null;
}

interface CartResponse {
  success: boolean;
  items: CartApiItem[];
  totalAmount: number;
}

type DrawerItem = ProductItem & {
  quantity: number;
};

export default function SiteHeader() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [cartItems, setCartItems] = useState<DrawerItem[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);

  const sessionUser = session?.user as SessionUser | undefined;

  const user: NavbarUser | null = sessionUser
    ? {
        id: sessionUser.id,
        name: sessionUser.name,
        email: sessionUser.email,
        role:
          sessionUser.role === "admin" || sessionUser.role === "seller"
            ? sessionUser.role
            : "buyer",
        image: sessionUser.image ?? undefined,
      }
    : null;

  const getToken = useCallback(async () => {
    const tokenResult = await authClient.token();
    return tokenResult.data?.token;
  }, []);

  const loadCart = useCallback(async () => {
    if (!API_URL || !sessionUser || sessionUser.role !== "buyer") {
      setCartItems([]);
      setCartCount(0);
      return;
    }

    try {
      const token = await getToken();

      if (!token) {
        setCartItems([]);
        setCartCount(0);
        return;
      }

      const response = await fetch(`${API_URL}/api/cart`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to retrieve cart.");
      }

      const data: CartResponse = await response.json();

      const mappedItems: DrawerItem[] = data.items
        .filter((item) => item.available && item.product)
        .map((item) => {
          const product = item.product!;

          return {
            _id: product._id,
            name: product.name,
            thumbnail: product.thumbnail?.url ?? "",
            category: "Digital Product",
            price: product.regularPrice,
            discountPrice: product.discountPrice,
            rating: 0,
            sellerName: "PixelMart Creator",
            quantity: item.quantity,
          };
        });

      setCartItems(mappedItems);

      setCartCount(
        mappedItems.reduce((total, item) => total + item.quantity, 0),
      );
    } catch (error) {
      console.error("Failed to load cart:", error);
    }
  }, [getToken, sessionUser?.id, sessionUser?.role]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  useEffect(() => {
    window.addEventListener("pixelmart-cart-updated", loadCart);

    return () => {
      window.removeEventListener("pixelmart-cart-updated", loadCart);
    };
  }, [loadCart]);
  
  const removeCartItem = async (productId: string) => {
    try {
      const token = await getToken();

      if (!token || !API_URL) {
        throw new Error("Authentication required.");
      }

      const response = await fetch(`${API_URL}/api/cart/items/${productId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to remove product.");
      }

      await loadCart();
    } catch (error) {
      console.error("Failed to remove cart item:", error);
    }
  };

  const clearCart = async () => {
    try {
      const token = await getToken();

      if (!token || !API_URL) {
        throw new Error("Authentication required.");
      }

      const response = await fetch(`${API_URL}/api/cart`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to clear cart.");
      }

      setCartItems([]);
      setCartCount(0);
    } catch (error) {
      console.error("Failed to clear cart:", error);
    }
  };

  const handleLogout = async () => {
    await authClient.signOut();
    setCartItems([]);
    setCartCount(0);
    setIsCartOpen(false);
    router.push("/login");
    router.refresh();
  };

    return (
      <>
        <Suspense
          fallback={
            <div className="h-14 max-w-7xl mx-auto mt-3 rounded-2xl bg-white/85 border border-[#E3DFD7]/80" />
          }
        >
          <Navbar
            user={user}
            cartCount={cartCount}
            onOpenCart={() => setIsCartOpen(true)}
            onOpenAI={() => setIsAIOpen(true)}
            onLogout={handleLogout}
          />
        </Suspense>

        <CartDrawer
          isOpen={isCartOpen}
          items={cartItems}
          onClose={() => setIsCartOpen(false)}
          onRemoveItem={removeCartItem}
          onClearCart={clearCart}
        />

        <AICuratorDrawer isOpen={isAIOpen} onClose={() => setIsAIOpen(false)} />
      </>
    );
}
