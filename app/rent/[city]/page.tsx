import type { Metadata } from "next";
import Link from "next/link";
import { getBaseUrl } from "@/lib/url";

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const decoded = decodeURIComponent(city);
  const title = `Rent & Find Listings in ${decoded} | GlobalNest`;
  const description = `Browse rental listings and second-hand items in ${decoded}. Furniture, electronics, and more for people moving to or from ${decoded}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${getBaseUrl()}/rent/${city}`,
      siteName: "GlobalNest",
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description },
    alternates: { canonical: `${getBaseUrl()}/rent/${city}` },
  };
}

export default async function RentCityPage({ params }: Props) {
  const { city } = await params;
  const decoded = decodeURIComponent(city);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Rent and find listings in ${decoded}`,
    description: `Marketplace listings in ${decoded} for rent and second-hand items.`,
    url: `${getBaseUrl()}/rent/${city}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900">
          Listings in {decoded}
        </h1>
        <p className="mt-2 text-slate-600">
          Find and post items for rent or sale in {decoded}.
        </p>
        <Link
          href={`/search?city=${encodeURIComponent(decoded)}`}
          className="mt-6 inline-block rounded-lg bg-primary-500 px-5 py-2.5 font-medium text-white hover:bg-primary-600"
        >
          Browse listings in {decoded}
        </Link>
      </div>
    </>
  );
}
