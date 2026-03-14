"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

type Message = {
  id: string;
  body: string;
  createdAt: string;
  senderId: string;
  sender: { id: string; name: string | null };
};

export default function ConversationPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversation, setConversation] = useState<{
    id: string;
    listing: { id: string; title: string };
    otherUser?: { id: string; name: string | null };
  } | null>(null);
  const [input, setInput] = useState("");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.user) router.replace("/login");
        else setCurrentUserId(d.user.id);
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetch(`/api/messages?conversationId=${id}`).then((r) => r.json()),
      fetch(`/api/conversations/${id}`).then((r) => r.json()),
    ]).then(([msgRes, convRes]) => {
      setMessages(msgRes.messages ?? []);
      if (convRes.id) setConversation(convRes);
      else setConversation({ id, listing: { id: "", title: "Conversation" } });
    }).catch(() => setMessages([])).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const body = input.trim();
    if (!body || sending) return;
    setSending(true);
    setInput("");
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: id, body }),
      });
      const data = await res.json();
      if (data.id) setMessages((prev) => [...prev, data]);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 w-3/4 animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  const listingId = conversation?.listing?.id;
  const listingTitle = conversation?.listing?.title;
  const isMe = (senderId: string) => currentUserId === senderId;

  return (
    <div className="mx-auto flex max-w-2xl flex-col px-4 py-6">
      <div className="mb-4 flex items-center gap-2">
        <Link href="/messages" className="text-slate-500 hover:text-slate-700">
          ← Back
        </Link>
        {listingId && (
          <Link
            href={`/listing/${listingId}`}
            className="ml-2 font-medium text-primary-600 hover:underline"
          >
            {listingTitle}
          </Link>
        )}
      </div>

      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m) => {
            return (
              <div
                key={m.id}
                className={`flex ${isMe(m.senderId) ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 ${
                    isMe(m.senderId) ? "bg-primary-500 text-white" : "bg-slate-100 text-slate-900"
                  }`}
                >
                  <p className="text-sm">{m.body}</p>
                  <p className={`mt-0.5 text-xs ${isMe(m.senderId) ? "text-primary-100" : "text-slate-500"}`}>
                    {new Date(m.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex gap-2 border-t border-slate-200 p-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white hover:bg-primary-600 disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
