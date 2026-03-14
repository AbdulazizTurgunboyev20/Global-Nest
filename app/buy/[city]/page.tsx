import type { Metadata } from "next";
import Link from "next/link";
import { getBaseUrl } from "@/lib/url";

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const decoded = decodeURIComponent(city);
  const title = `Buy Listings in ${decoded} | GlobalNest`;
  const description = `Buy second-hand furniture, electronics, and more in ${decoded}. Marketplace for expats and locals.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${getBaseUrl()}/buy/${city}`,
      siteName: "GlobalNest",
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description },
    alternates: { canonical: `${getBaseUrl()}/buy/${city}` },
  };
}

export default async function BuyCityPage({ params }: Props) {
  const { city } = await params;
  const decoded = decodeURIComponent(city);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Buy listings in ${decoded}`,
    description: `Second-hand and marketplace listings to buy in ${decoded}.`,
    url: `${getBaseUrl()}/buy/${city}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900">
          Buy in {decoded}
        </h1>
        <p className="mt-2 text-slate-600">
          Second-hand furniture, electronics, and more in {decoded}.
        </p>
        <Link
          href={`/search?city=${encodeURIComponent(decoded)}`}
          className="mt-6 inline-block rounded-lg bg-primary-500 px-5 py-2.5 font-medium text-white hover:bg-primary-600"
        >
          Browse buy listings in {decoded}
        </Link>
      </div>
    </>
  );
}
