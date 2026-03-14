import { prisma } from "./prisma";

export async function recordListingView(listingId: string): Promise<void> {
  await prisma.listingAnalytics.upsert({
    where: { listingId },
    create: { listingId, viewCount: 1, contactClicks: 0 },
    update: { viewCount: { increment: 1 } },
  });
}

export async function recordContactClick(listingId: string): Promise<void> {
  await prisma.listingAnalytics.upsert({
    where: { listingId },
    create: { listingId, viewCount: 0, contactClicks: 1 },
    update: { contactClicks: { increment: 1 } },
  });
}
