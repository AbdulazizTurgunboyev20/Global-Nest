"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, CATEGORY_TO_ENUM, COUNTRIES } from "@/lib/constants";

export default function PostPage() {
  const router = useRouter();
  const [auth, setAuth] = useState<{ user: unknown } | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    country: "",
    city: "",
  });
  const [shortDescription, setShortDescription] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then(setAuth)
      .catch(() => setAuth({ user: null }));
  }, []);

  useEffect(() => {
    if (auth && !auth.user) router.replace("/login");
  }, [auth, router]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.set("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.url) setImages((prev) => [...prev, data.url]);
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAiGenerate = async () => {
    if (!shortDescription.trim()) {
      alert("Enter a short description first.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/generate-listing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shortDescription: shortDescription.trim() }),
      });
      const data = await res.json();
      if (data.title) {
        setForm((f) => ({
          ...f,
          title: data.title,
          description: data.description,
          price: String(data.suggestedPrice ?? ""),
          category: data.category ? (data.category === "HomeAppliances" ? "HomeAppliances" : data.category) : f.category,
        }));
      } else if (data.error) alert(data.error);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.price || !form.category || !form.country || !form.city) {
      alert("Please fill all required fields.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, price: parseFloat(form.price), images }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push(`/listing/${data.id}`);
      } else {
        alert(data.error || "Failed to create listing");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!auth) return <div className="p-8 text-center">Loading...</div>;
  if (!auth.user) return null;

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-800">Post a listing</h1>

      <div className="mb-6 rounded-xl border border-primary-200 bg-primary-50/50 p-4">
        <label className="mb-1 block text-sm font-medium text-slate-700">AI assist: describe your item</label>
        <textarea
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="e.g. IKEA white shelf, 5x5, good condition, Berlin"
          className="mb-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          rows={2}
        />
        <button
          type="button"
          onClick={handleAiGenerate}
          disabled={aiLoading}
          className="rounded-lg bg-primary-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-600 disabled:opacity-50"
        >
          {aiLoading ? "Generating..." : "Generate title, description & price"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">Title *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="e.g. IKEA KALLAX shelf"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">Description *</label>
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="Condition, dimensions, pick-up only..."
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">Price (USD) *</label>
          <input
            type="number"
            required
            min="0"
            step="0.01"
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="0"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">Category *</label>
          <select
            required
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          >
            <option value="">Select</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={CATEGORY_TO_ENUM[c]}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">Country *</label>
          <select
            required
            value={form.country}
            onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          >
            <option value="">Select</option>
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">City *</label>
          <input
            type="text"
            required
            value={form.city}
            onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="e.g. Berlin"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">Photos</label>
          <div className="flex flex-wrap gap-2">
            {images.map((url, i) => (
              <div key={url} className="relative">
                <img
                  src={url}
                  alt=""
                  className="h-20 w-20 rounded-lg object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute -right-1 -top-1 rounded-full bg-red-500 p-0.5 text-white"
                >
                  ×
                </button>
              </div>
            ))}
            <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-slate-400 hover:border-primary-400 hover:text-primary-500">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFile}
                disabled={uploading}
              />
              {uploading ? "..." : "+"}
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-primary-500 py-3 font-medium text-white hover:bg-primary-600 disabled:opacity-50"
        >
          {loading ? "Posting..." : "Post listing"}
        </button>
      </form>
    </div>
  );
}
