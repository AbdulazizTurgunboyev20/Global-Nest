"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatPrice, parseImages } from "@/lib/utils";

type Conversation = {
  id: string;
  listing: { id: string; title: string; price: number; images: string };
  otherUser: { id: string; name: string | null; email: string } | undefined;
  lastMessage: { body: string; createdAt: string; senderId: string } | null;
  updatedAt: string;
};

export default function MessagesPage() {
  const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.user) router.replace("/login");
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  useEffect(() => {
    fetch("/api/conversations")
      .then((r) => r.json())
      .then((d) => {
        if (d.error && d.error === "Unauthorized") router.replace("/login");
        else setConversations(d.conversations ?? []);
      })
      .catch(() => setConversations([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6">
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-4 rounded-xl border bg-white p-4">
              <div className="h-14 w-14 flex-shrink-0 animate-pulse rounded-lg bg-slate-200" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold text-slate-800">Messages</h1>
      {conversations.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-500">
          No conversations yet. Message a seller from a listing page.
        </p>
      ) : (
        <ul className="space-y-2">
          {conversations.map((c) => {
            const imgs = parseImages(c.listing?.images ?? "[]");
            const img = imgs[0];
            return (
              <li key={c.id}>
                <Link
                  href={`/messages/${c.id}`}
                  className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:bg-slate-50"
                >
                  <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    {img && (img.startsWith("http") || img.startsWith("/")) ? (
                      <img
                        src={img}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">
                        —
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900">{c.listing?.title ?? "Listing"}</p>
                    <p className="text-sm text-slate-500">
                      {c.otherUser?.name || c.otherUser?.email || "User"}
                    </p>
                    {c.lastMessage && (
                      <p className="mt-0.5 truncate text-sm text-slate-600">{c.lastMessage.body}</p>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
