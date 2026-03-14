export function cn(...classes: (string | undefined | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function parseImages(images: string): string[] {
  try {
    const arr = JSON.parse(images);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

/** Prefer normalized imagesList, fallback to legacy images JSON */
export function getListingImageUrls(listing: {
  images: string;
  imagesList?: { url: string; order: number }[];
}): string[] {
  if (listing.imagesList?.length) {
    return [...listing.imagesList]
      .sort((a, b) => a.order - b.order)
      .map((i) => i.url);
  }
  return parseImages(listing.images);
}
