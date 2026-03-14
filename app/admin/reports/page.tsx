"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Report = {
  id: string;
  reason: string;
  details: string | null;
  status: string;
  createdAt: string;
  listing: { id: string; title: string };
  reporter: { email: string; name: string | null };
};

export default function AdminReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.user?.isAdmin) router.replace("/");
      })
      .catch(() => router.replace("/"));
  }, [router]);

  useEffect(() => {
    fetch("/api/admin/reports")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) router.replace("/");
        else setReports(d.reports ?? []);
      })
      .catch(() => router.replace("/"))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/admin/reports/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin" className="text-primary-600 hover:underline">
          ← Listings
        </Link>
        <h1 className="text-2xl font-bold text-slate-800">Reports</h1>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : reports.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-500">
          No reports.
        </p>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/listing/${r.listing.id}`}
                    className="font-medium text-primary-600 hover:underline"
                  >
                    {r.listing.title}
                  </Link>
                  <p className="text-sm text-slate-600">{r.reason}</p>
                  {r.details && (
                    <p className="mt-1 text-sm text-slate-500">{r.details}</p>
                  )}
                  <p className="mt-1 text-xs text-slate-400">
                    by {r.reporter.name || r.reporter.email} · {new Date(r.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-medium ${
                      r.status === "Resolved" || r.status === "Dismissed"
                        ? "bg-slate-100 text-slate-600"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {r.status}
                  </span>
                  {r.status === "Pending" && (
                    <>
                      <button
                        onClick={() => updateStatus(r.id, "Resolved")}
                        className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50"
                      >
                        Resolve
                      </button>
                      <button
                        onClick={() => updateStatus(r.id, "Dismissed")}
                        className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50"
                      >
                        Dismiss
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
