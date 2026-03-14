"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type MapListing = {
  id: string;
  title: string;
  price: number;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
};

export default function MapPage() {
  const router = useRouter();
  const mapRef = useRef<HTMLDivElement>(null);
  const [listings, setListings] = useState<MapListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [map, setMap] = useState<{ remove: () => void } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/listings/map")
      .then((r) => r.json())
      .then((d) => setListings(d.listings ?? []))
      .catch(() => setListings([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!mapRef.current || typeof window === "undefined") return;

    const loadMap = async () => {
      const L = await import("leaflet");
      await import("leaflet/dist/leaflet.css");

      const m = L.map(mapRef.current!).setView([52.52, 13.405], 4);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
      }).addTo(m);

      const markers: ReturnType<typeof L.marker>[] = [];
      for (const l of listings) {
        const marker = L.marker([l.latitude, l.longitude])
          .bindPopup(
            `<div class="p-2 min-w-[180px]">
              <a href="/listing/${l.id}" class="font-semibold text-primary-600 hover:underline">${escapeHtml(l.title)}</a>
              <p class="text-sm text-slate-600">$${l.price} · ${escapeHtml(l.city)}, ${escapeHtml(l.country)}</p>
              <a href="/listing/${l.id}" class="mt-2 inline-block text-sm font-medium text-primary-600">View</a>
            </div>`
          )
          .addTo(m);
        marker.on("popupopen", () => setSelectedId(l.id));
        markers.push(marker);
      }

      setMap(m as unknown as { remove: () => void });
      return () => {
        m.remove();
      };
    };

    if (listings.length > 0) loadMap();
    return () => {
      if (map) map.remove();
    };
  }, [listings]);

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center">
        <p className="text-slate-500">Loading map...</p>
      </div>
    );
  }

  return (
    <div className="relative h-[calc(100vh-3.5rem)] w-full">
      <div ref={mapRef} className="h-full w-full" />
      <div className="absolute left-4 top-4 rounded-lg bg-white p-3 shadow-md">
        <h1 className="font-semibold text-slate-800">Explore listings</h1>
        <p className="text-sm text-slate-500">
          {listings.length} listings with location
        </p>
        <Link
          href="/search"
          className="mt-2 inline-block text-sm font-medium text-primary-600 hover:underline"
        >
          View all search
        </Link>
      </div>
    </div>
  );
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
