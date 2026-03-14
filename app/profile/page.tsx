"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ListingCard } from "@/components/ListingCard";

type User = { id: string; email: string; name: string | null };
type Listing = {
  id: string;
  title: string;
  price: number;
  category: string;
  country: string;
  city: string;
  images: string;
};

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.user) router.replace("/login");
        else setUser(d.user);
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/listings/mine")
      .then((r) => r.json())
      .then((d) => setListings(d.listings || []))
      .finally(() => setLoading(false));
  }, [user]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  if (!user) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold text-slate-800">Profile</h1>

      <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="font-medium text-slate-900">{user.name || "No name"}</p>
        <p className="text-slate-600">{user.email}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/post"
            className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white hover:bg-primary-600"
          >
            Post item
          </Link>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Log out
          </button>
        </div>
      </div>

      <h2 className="mb-4 text-lg font-semibold text-slate-800">My listings</h2>
      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : listings.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-slate-500">
          You haven’t posted any items yet.{" "}
          <Link href="/post" className="font-medium text-primary-600 hover:underline">
            Post one
          </Link>
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}
    </div>
  );
}
