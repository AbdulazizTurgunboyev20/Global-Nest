import type { Metadata } from "next";
import Link from "next/link";
import { getBaseUrl } from "@/lib/url";

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const decoded = decodeURIComponent(city);
  const title = `Jobs & Opportunities in ${decoded} | GlobalNest`;
  const description = `Explore opportunities and local marketplace in ${decoded}. Connect with buyers and sellers.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${getBaseUrl()}/jobs/${city}`,
      siteName: "GlobalNest",
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description },
    alternates: { canonical: `${getBaseUrl()}/jobs/${city}` },
  };
}

export default async function JobsCityPage({ params }: Props) {
  const { city } = await params;
  const decoded = decodeURIComponent(city);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Jobs and opportunities in ${decoded}`,
    description: `Local marketplace and opportunities in ${decoded}.`,
    url: `${getBaseUrl()}/jobs/${city}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900">
          Opportunities in {decoded}
        </h1>
        <p className="mt-2 text-slate-600">
          Connect with the marketplace in {decoded}. Post and find listings.
        </p>
        <Link
          href={`/search?city=${encodeURIComponent(decoded)}`}
          className="mt-6 inline-block rounded-lg bg-primary-500 px-5 py-2.5 font-medium text-white hover:bg-primary-600"
        >
          Browse in {decoded}
        </Link>
      </div>
    </>
  );
}
