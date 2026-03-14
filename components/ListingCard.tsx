"use client";

import Link from "next/link";
import Image from "next/image";
import { formatPrice, parseImages } from "@/lib/utils";
import { ENUM_TO_CATEGORY_LABEL } from "@/lib/constants";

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

export function ListingCard({ listing }: { listing: Listing }) {
  const imgs = parseImages(listing.images);
  const src = imgs[0] || "/placeholder.svg";

  return (
    <Link href={`/listing/${listing.id}`} className="listing-card block">
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
          {src.startsWith("http") || src.startsWith("/") ? (
            <Image
              src={src === "/placeholder.svg" ? "https://placehold.co/400x300/e2e8f0/64748b?text=No+image" : src}
              alt={listing.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 50vw, 33vw"
              unoptimized
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-slate-200 text-slate-500">
              No image
            </div>
          )}
          {listing.isFeatured && (
            <span className="absolute left-2 top-2 rounded bg-amber-500 px-2 py-0.5 text-xs font-medium text-white">
              Featured
            </span>
          )}
        </div>
        <div className="p-3">
          <p className="truncate font-medium text-slate-900">{listing.title}</p>
          <p className="mt-0.5 text-lg font-semibold text-primary-600">{formatPrice(listing.price)}</p>
          <p className="text-xs text-slate-500">
            {listing.city}, {listing.country} · {ENUM_TO_CATEGORY_LABEL[listing.category] ?? listing.category}
          </p>
        </div>
      </article>
    </Link>
  );
}
