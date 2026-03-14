"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatPrice, parseImages } from "@/lib/utils";
import Image from "next/image";

type Listing = {
  id: string;
  title: string;
  price: number;
  category: string;
  country: string;
  city: string;
  images: string;
  isActive: boolean;
  isFeatured: boolean;
  user: { name: string | null; email: string };
};

export default function AdminPage() {
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [includeInactive, setIncludeInactive] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.user?.isAdmin) router.replace("/");
      })
      .catch(() => router.replace("/"));
  }, [router]);

  useEffect(() => {
    fetch(`/api/admin/listings?includeInactive=${includeInactive}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) router.replace("/");
        else setListings(d.listings || []);
      })
      .catch(() => router.replace("/"))
      .finally(() => setLoading(false));
  }, [includeInactive, router]);

  const toggleFeatured = async (id: string, current: boolean) => {
    await fetch(`/api/admin/listings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: !current }),
    });
    setListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, isFeatured: !current } : l))
    );
  };

  const deleteListing = async (id: string) => {
    if (!confirm("Deactivate this listing?")) return;
    await fetch(`/api/admin/listings/${id}`, { method: "DELETE" });
    setListings((prev) => prev.map((l) => (l.id === id ? { ...l, isActive: false } : l)));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-800">Admin – Moderate listings</h1>
        <div className="flex items-center gap-4">
          <Link href="/admin/reports" className="text-sm font-medium text-slate-600 hover:text-slate-800">
            Reports
          </Link>
          <Link href="/admin/users" className="text-sm font-medium text-slate-600 hover:text-slate-800">
            Users
          </Link>
          <input
            type="checkbox"
            checked={includeInactive}
            onChange={(e) => setIncludeInactive(e.target.checked)}
          />
          Include inactive
        </label>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : (
        <div className="space-y-4">
          {listings.map((l) => {
            const imgs = parseImages(l.images);
            const src = imgs[0] || "";
            return (
              <div
                key={l.id}
                className={`flex flex-col gap-4 rounded-xl border bg-white p-4 shadow-sm sm:flex-row sm:items-center ${!l.isActive ? "opacity-60" : ""}`}
              >
                <div className="relative h-24 w-32 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  {src && (src.startsWith("http") || src.startsWith("/")) ? (
                    <Image
                      src={src}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-slate-400">
                      No image
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/listing/${l.id}`} className="font-medium text-slate-900 hover:underline">
                    {l.title}
                  </Link>
                  <p className="text-sm text-slate-500">
                    {formatPrice(l.price)} · {l.city}, {l.country} · {l.user.email}
                  </p>
                  {!l.isActive && (
                    <span className="mt-1 inline-block text-xs font-medium text-amber-600">
                      Inactive
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => toggleFeatured(l.id, l.isFeatured)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
                  >
                    {l.isFeatured ? "Unfeature" : "Feature"}
                  </button>
                  {l.isActive && (
                    <button
                      onClick={() => deleteListing(l.id)}
                      className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm text-red-700 hover:bg-red-100"
                    >
                      Deactivate
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
