"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import RevealSection from "@/components/home/RevealSection";

export default function BecomeSellerSection() {
  const [isOpen, setIsOpen] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("apply") === "true") {
      setIsOpen(true);

      requestAnimationFrame(() => {
        setTimeout(() => {
          sectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 300);
      });
    }
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setIsSuccess(false);

    try {
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Please sign in before applying.");
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL;

      if (!apiUrl) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(`${apiUrl}/api/sellers/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.token}`,
        },
        body: JSON.stringify({
          businessName,
          description,
          reason,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Application submission failed.");
      }

      setIsSuccess(true);
      setMessage(
        result.message || "Seller application submitted successfully.",
      );
      setBusinessName("");
      setDescription("");
      setReason("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
      <div
        ref={sectionRef}
        id="become-seller"
        className="scroll-mt-24 rounded-3xl bg-[#111318] text-white p-8 sm:p-12 flex flex-wrap items-center justify-between gap-6"
      >
        <div className="max-w-xl">
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#F97316]">
            Creator Program
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight mt-2">
            Turn your templates into recurring revenue.
          </h2>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            Join independent studios keeping 90% of every verified sale on
            PixelMart.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsOpen(!isOpen);
            setMessage("");
          }}
          className="px-6 py-3.5 rounded-full bg-[#F97316] text-white text-sm font-bold hover:opacity-95 transition shrink-0"
        >
          {isOpen ? "Close Application" : "Become a Seller →"}
        </button>
      </div>

      {isOpen && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 bg-white border border-[#E3DFD7] rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div>
            <h3 className="text-xl font-bold text-[#111318]">
              Seller Application
            </h3>
            <p className="text-sm text-[#5A6070] mt-1">
              Tell us about your digital product business.
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#111318] mb-2">
              Business Name
            </label>
            <input
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Your studio or business name"
              className="w-full rounded-xl border border-[#E3DFD7] px-4 py-3 text-sm text-[#111318] outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#111318] mb-2">
              Business Description
            </label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your business and the digital products you create."
              rows={3}
              className="w-full rounded-xl border border-[#E3DFD7] px-4 py-3 text-sm text-[#111318] outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#111318] mb-2">
              Why do you want to become a seller?
            </label>
            <textarea
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Tell us why you want to join PixelMart."
              rows={3}
              className="w-full rounded-xl border border-[#E3DFD7] px-4 py-3 text-sm text-[#111318] outline-none focus:border-[#1D4ED8]"
            />
          </div>

          {message && (
            <p
              role="status"
              className={`text-sm ${
                isSuccess ? "text-[#0F766E]" : "text-red-600"
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-[#F97316] text-white text-sm font-bold hover:opacity-95 transition disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      )}
    </RevealSection>
  );
}
