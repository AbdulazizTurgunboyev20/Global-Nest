"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { formatPrice, parseImages } from "@/lib/utils";
import { ENUM_TO_CATEGORY_LABEL } from "@/lib/constants";

type Listing = {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  country: string;
  city: string;
  images: string;
  imageUrls?: string[];
  user: { id: string; name: string | null; email: string };
};

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [listing, setListing] = useState<Listing | null>(null);
  const [favorited, setFavorited] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [messageLoading, setMessageLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/listings/${id}`)
      .then((r) => r.json())
      .then((d) => (d.error ? null : setListing(d)))
      .catch(() => setListing(null));
  }, [id]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setLoggedIn(!!d.user);
        setCurrentUserId(d.user?.id ?? null);
      });
  }, []);

  useEffect(() => {
    if (!loggedIn) return;
    fetch(`/api/favorites/check?listingId=${id}`)
      .then((r) => r.json())
      .then((d) => setFavorited(d.favorited));
  }, [id, loggedIn]);

  const toggleFavorite = async () => {
    if (!loggedIn) {
      router.push("/login");
      return;
    }
    if (favorited) {
      await fetch(`/api/favorites?listingId=${id}`, { method: "DELETE" });
      setFavorited(false);
    } else {
      await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: id }),
      });
      setFavorited(true);
    }
  };

  if (!listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-slate-500">Listing not found.</p>
        <Link href="/" className="mt-4 inline-block text-primary-600 hover:underline">
          Back to home
        </Link>
      </div>
    );
  }

  const imgs = listing.imageUrls?.length ? listing.imageUrls : parseImages(listing.images);
  const hasImages = imgs.length > 0;
  const categoryLabel = ENUM_TO_CATEGORY_LABEL[listing.category] ?? listing.category;

  const handleReport = async () => {
    const reason = prompt("Reason for reporting (e.g. spam, inappropriate):");
    if (!reason?.trim()) return;
    setReportLoading(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: listing.id, reason: reason.trim() }),
      });
      if (res.ok) alert("Report submitted. Thank you.");
      else {
        const d = await res.json();
        alert(d.error || "Failed to submit report");
      }
    } finally {
      setReportLoading(false);
    }
  };

  const trackContactClick = () => {
    fetch(`/api/listings/${listing.id}/contact-click`, { method: "POST" }).catch(() => {});
  };

  const handleMessageSeller = async () => {
    if (!loggedIn) {
      router.push("/login");
      return;
    }
    trackContactClick();
    setMessageLoading(true);
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: listing.id }),
      });
      const data = await res.json();
      if (data.id) router.push(`/messages/${data.id}`);
      else if (data.error) alert(data.error);
    } finally {
      setMessageLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Gallery */}
        <div className="relative aspect-[4/3] w-full bg-slate-100">
          {hasImages ? (
            imgs.length === 1 ? (
              <Image
                src={imgs[0].startsWith("http") || imgs[0].startsWith("/") ? imgs[0] : imgs[0]}
                alt={listing.title}
                fill
                className="object-cover"
                unoptimized
                priority
              />
            ) : (
              <div className="flex h-full overflow-x-auto snap-x snap-mandatory gap-2 p-2">
                {imgs.map((src, i) => (
                  <div key={i} className="relative h-full min-w-full flex-shrink-0 snap-center">
                    <Image
                      src={src.startsWith("http") || src.startsWith("/") ? src : src}
                      alt={`${listing.title} ${i + 1}`}
                      fill
                      className="object-cover rounded-lg"
                      unoptimized
                    />
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400">No image</div>
          )}
          {loggedIn && (
            <button
              onClick={toggleFavorite}
              className="absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow"
              aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
            >
              <span className="text-xl">{favorited ? "❤️" : "🤍"}</span>
            </button>
          )}
        </div>

        <div className="p-6">
          <h1 className="text-2xl font-bold text-slate-900">{listing.title}</h1>
          <p className="mt-2 text-2xl font-semibold text-primary-600">{formatPrice(listing.price)}</p>
          <p className="text-sm text-slate-500">
            {listing.city}, {listing.country} · {categoryLabel}
          </p>

          <div className="mt-6 border-t border-slate-200 pt-6">
            <h2 className="font-semibold text-slate-800">Description</h2>
            <p className="mt-2 whitespace-pre-wrap text-slate-600">{listing.description}</p>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-6">
            <h2 className="font-semibold text-slate-800">Seller</h2>
            <p className="mt-1 text-slate-600">{listing.user.name || "GlobalNest user"}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {listing.user.id !== currentUserId && (
                <button
                  onClick={handleMessageSeller}
                  disabled={messageLoading}
                  className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white hover:bg-primary-600 disabled:opacity-50"
                >
                  {messageLoading ? "Opening..." : "Message seller"}
                </button>
              )}
              <a
                href={`mailto:${listing.user.email}?subject=GlobalNest: ${listing.title}`}
                onClick={trackContactClick}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Email seller
              </a>
              <button
                onClick={handleReport}
                disabled={reportLoading}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-50"
              >
                {reportLoading ? "..." : "Report"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
