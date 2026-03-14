import Link from "next/link";
import { ListingCard } from "@/components/ListingCard";
import { getBaseUrl } from "@/lib/url";

async function getFeatured() {
  const base = getBaseUrl();
  const res = await fetch(`${base}/api/listings?featured=true&limit=6`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) return { listings: [] };
  return res.json();
}

async function getLatest() {
  const base = getBaseUrl();
  const res = await fetch(`${base}/api/listings?latest=true&limit=12`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) return { listings: [] };
  return res.json();
}

export default async function HomePage() {
  const [featured, latest] = await Promise.all([getFeatured(), getLatest()]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <section className="mb-12 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 p-8 text-white">
        <h1 className="text-3xl font-bold md:text-4xl">Welcome to GlobalNest</h1>
        <p className="mt-2 text-lg opacity-95">
          Buy and sell used household items and furniture when you move between countries.
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          <Link
            href="/search"
            className="rounded-lg bg-white px-5 py-2.5 font-medium text-primary-700 hover:bg-slate-100"
          >
            Browse listings
          </Link>
          <Link
            href="/post"
            className="rounded-lg border-2 border-white px-5 py-2.5 font-medium hover:bg-white/10"
          >
            Post an item
          </Link>
        </div>
      </section>

      {featured.listings?.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 text-xl font-semibold text-slate-800">Featured listings</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.listings.map((l: { id: string; title: string; price: number; category: string; country: string; city: string; images: string; isFeatured?: boolean }) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-800">Latest listings</h2>
          <Link href="/search" className="text-sm font-medium text-primary-600 hover:underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {latest.listings?.length > 0 ? (
            latest.listings.map((l: { id: string; title: string; price: number; category: string; country: string; city: string; images: string }) => (
              <ListingCard key={l.id} listing={l} />
            ))
          ) : (
            <p className="col-span-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-500">
              No listings yet. Be the first to{" "}
              <Link href="/post" className="font-medium text-primary-600 hover:underline">
                post an item
              </Link>
              .
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
