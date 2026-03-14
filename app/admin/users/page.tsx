"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type User = {
  id: string;
  email: string;
  name: string | null;
  isAdmin: boolean;
  bannedAt: string | null;
  createdAt: string;
  _count: { listings: number };
};

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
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
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) router.replace("/");
        else setUsers(d.users ?? []);
      })
      .catch(() => router.replace("/"))
      .finally(() => setLoading(false));
  }, []);

  const toggleBan = async (u: User) => {
    if (!confirm(u.bannedAt ? "Unban this user?" : "Ban this user? They will be logged out.")) return;
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ banned: !u.bannedAt }),
    });
    const updated = await res.json();
    setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, bannedAt: updated.bannedAt } : x)));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin" className="text-primary-600 hover:underline">
          ← Listings
        </Link>
        <h1 className="text-2xl font-bold text-slate-800">Users</h1>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-700">Email</th>
                <th className="px-4 py-3 font-medium text-slate-700">Name</th>
                <th className="px-4 py-3 font-medium text-slate-700">Listings</th>
                <th className="px-4 py-3 font-medium text-slate-700">Status</th>
                <th className="px-4 py-3 font-medium text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-slate-100">
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.name ?? "—"}</td>
                  <td className="px-4 py-3">{u._count.listings}</td>
                  <td className="px-4 py-3">
                    {u.isAdmin && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">
                        Admin
                      </span>
                    )}
                    {u.bannedAt && (
                      <span className="ml-1 rounded bg-red-100 px-1.5 py-0.5 text-xs text-red-800">
                        Banned
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {!u.isAdmin && (
                      <button
                        onClick={() => toggleBan(u)}
                        className={`rounded px-2 py-1 text-xs font-medium ${
                          u.bannedAt
                            ? "bg-green-100 text-green-800 hover:bg-green-200"
                            : "bg-red-50 text-red-700 hover:bg-red-100"
                        }`}
                      >
                        {u.bannedAt ? "Unban" : "Ban"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
