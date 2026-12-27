"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState<"email" | "google" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasMinLength = password.length >= 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim()) {
      setError("Full name and email address are required.");
      return;
    }

    if (!hasMinLength || !hasUpper || !hasLower) {
      setError(
        "Password must be at least 6 characters and include both uppercase and lowercase letters.",
      );
      return;
    }

    setLoading("email");

    try {
      const { data, error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: photoURL.trim() || undefined,
      });

      if (error) {
        throw new Error(
          error.message || "Could not create your account. Please try again.",
        );
      }

      if (!data) {
        throw new Error("Account creation failed. Please try again.");
      }

      router.push("/dashboard/buyer");
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not create your account. Please try again.",
      );
    } finally {
      setLoading(null);
    }
  };

  const handleGoogleRegister = async () => {
    setError(null);
    setLoading("google");

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.origin,
      });

      if (error) {
        throw new Error(error.message || "Google registration failed.");
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Google registration failed. Please try again.",
      );
      setLoading(null);
    }
  };

  return (
    <main className="bg-[#F7F5F0] min-h-[calc(100vh-80px)] py-12 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E3DFD7] rounded-3xl overflow-hidden shadow-[0_24px_56px_-28px_rgba(17,19,24,0.18)]">
        <div className="lg:col-span-5 bg-gradient-to-br from-[#1D4ED8] via-blue-700 to-[#111318] text-white p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-[10.5px] font-bold uppercase tracking-widest text-amber-300 mb-4">
              <span className="w-2 h-2 rounded-full bg-amber-300" />
              Free Buyer Account
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Start building with{" "}
              <em className="font-serif italic font-normal text-amber-300 text-[1.12em]">
                verified
              </em>{" "}
              craft.
            </h1>
            <p className="text-sm text-blue-100 mt-3 leading-relaxed">
              New accounts start as Buyers by default. Upgrade anytime through
              the Become a Seller application.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 font-mono text-xs space-y-2">
            <div className="text-blue-100 mb-1">Password requirements:</div>
            <div
              className={`flex items-center gap-2 ${hasMinLength ? "text-emerald-300" : "text-white/70"}`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>At least 6 characters</span>
            </div>
            <div
              className={`flex items-center gap-2 ${hasUpper ? "text-emerald-300" : "text-white/70"}`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>At least 1 uppercase letter (A–Z)</span>
            </div>
            <div
              className={`flex items-center gap-2 ${hasLower ? "text-emerald-300" : "text-white/70"}`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>At least 1 lowercase letter (a–z)</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-8 sm:p-10">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#111318]">
              Create your account
            </h2>
            <p className="text-sm text-[#5A6070] mt-1">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-[#1D4ED8] font-semibold hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleRegister}
            disabled={loading !== null}
            className="w-full py-2.5 px-4 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] hover:border-[#111318] transition flex items-center justify-center gap-2.5 text-sm font-semibold text-[#111318] mb-5 disabled:opacity-60"
          >
            {loading === "google" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.3A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.3V6.6H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.4l4.01-3.1z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.6l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75z"
                />
              </svg>
            )}
            {loading === "google"
              ? "Connecting to Google..."
              : "Continue with Google"}
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="h-px bg-[#E3DFD7] flex-1" />
            <span className="font-mono text-[10px] uppercase text-[#5A6070]">
              or register with email
            </span>
            <div className="h-px bg-[#E3DFD7] flex-1" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  disabled={loading !== null}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nadia Karim"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318] focus:bg-white transition"
                />
              </div>
              <div>
                <label
                  htmlFor="reg-email"
                  className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  disabled={loading !== null}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318] focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-photo"
                className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5"
              >
                Profile Photo URL (optional)
              </label>
              <input
                id="reg-photo"
                type="url"
                disabled={loading !== null}
                value={photoURL}
                onChange={(e) => setPhotoURL(e.target.value)}
                placeholder="https://i.ibb.co/.../avatar.jpg"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318] focus:bg-white transition"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block font-mono text-[11px] font-bold uppercase text-[#5A6070] mb-1.5"
              >
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                required
                disabled={loading !== null}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 chars, uppercase & lowercase"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E3DFD7] bg-[#F7F5F0] text-sm text-[#111318] outline-none focus:border-[#111318] focus:bg-white transition"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 text-xs font-semibold text-[#F97316] bg-[#F97316]/10 border border-[#F97316]/25 rounded-xl px-3.5 py-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading !== null}
              className="w-full py-3 rounded-full bg-[#F97316] text-white text-sm font-bold hover:opacity-95 disabled:opacity-60 transition inline-flex items-center justify-center gap-2"
            >
              {loading === "email" && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}
              <span>
                {loading === "email" ? "Creating account..." : "Create Account"}
              </span>
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
