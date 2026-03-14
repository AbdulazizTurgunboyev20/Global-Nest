import { prisma } from "./prisma";
import type { NotificationType } from "@prisma/client";

export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  options?: { body?: string; link?: string }
): Promise<void> {
  await prisma.notification.create({
    data: {
      userId,
      type,
      title,
      body: options?.body ?? null,
      link: options?.link ?? null,
    },
  });
}
