"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ListingCard } from "@/components/ListingCard";
import Link from "next/link";

type Listing = {
  id: string;
  title: string;
  price: number;
  category: string;
  country: string;
  city: string;
  images: string;
  isFeatured?: boolean;
};

export default function FavoritesPage() {
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [auth, setAuth] = useState<{ user: unknown } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then(setAuth)
      .catch(() => setAuth({ user: null }));
  }, []);

  useEffect(() => {
    if (auth && !auth.user) {
      router.replace("/login");
      return;
    }
    if (!auth?.user) return;
    fetch("/api/favorites")
      .then((r) => r.json())
      .then((d) => setListings(d.listings || []))
      .finally(() => setLoading(false));
  }, [auth, router]);

  if (!auth) return <div className="p-8 text-center">Loading...</div>;
  if (!auth.user) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold text-slate-800">Favorites</h1>

      {loading ? (
        <p className="py-12 text-center text-slate-500">Loading...</p>
      ) : listings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
          <p className="text-slate-500">You haven’t saved any listings yet.</p>
          <Link href="/search" className="mt-4 inline-block font-medium text-primary-600 hover:underline">
            Browse listings
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}
    </div>
  );
}
