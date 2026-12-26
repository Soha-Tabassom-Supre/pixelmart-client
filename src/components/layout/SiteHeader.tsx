"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar, { type NavbarUser } from "@/components/layout/Navbar";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface CartResponse {
  success: boolean;
  items: {
    quantity: number;
  }[];
}

export default function SiteHeader() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [cartCount, setCartCount] = useState(0);

  const sessionUser = session?.user as
    | (typeof session.user & { role?: string })
    | undefined;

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

  useEffect(() => {
    if (!sessionUser || sessionUser.role !== "buyer") {
      setCartCount(0);
      return;
    }

    async function loadCart() {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) return;

        const response = await fetch(`${API_URL}/api/cart`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) return;

        const data: CartResponse = await response.json();

        setCartCount(
          data.items.reduce((total, item) => total + item.quantity, 0),
        );
      } catch (error) {
        console.error("Failed to load cart:", error);
      }
    }

    loadCart();
  }, [sessionUser?.id, sessionUser?.role]);

  async function handleLogout() {
    await authClient.signOut();
    setCartCount(0);
    router.push("/login");
    router.refresh();
  }

  return (
    <Navbar
      user={user}
      cartCount={cartCount}
      onOpenCart={() => router.push("/cart")}
      onLogout={handleLogout}
    />
  );
}
