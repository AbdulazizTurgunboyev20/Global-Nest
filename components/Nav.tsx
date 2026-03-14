"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { NotificationDropdown } from "./NotificationDropdown";

type User = { id: string; email: string; name: string | null; isAdmin?: boolean } | null;

export function Nav() {
  const pathname = usePathname();
  const [user, setUser] = useState<User>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(() => setUser(null));
  }, [pathname]);

  const isAuthPage = pathname === "/login" || pathname === "/register";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-primary-600">
          <span className="text-xl">🌍</span>
          <span className="hidden sm:inline">GlobalNest</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary-600",
              pathname === "/" ? "text-primary-600" : "text-slate-600"
            )}
          >
            Home
          </Link>
          <Link
            href="/search"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary-600",
              pathname === "/search" ? "text-primary-600" : "text-slate-600"
            )}
          >
            Search
          </Link>
          <Link
            href="/map"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary-600",
              pathname === "/map" ? "text-primary-600" : "text-slate-600"
            )}
          >
            Map
          </Link>
          {user && (
            <>
              <Link
                href="/post"
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary-600",
                  pathname === "/post" ? "text-primary-600" : "text-slate-600"
                )}
              >
                Post Item
              </Link>
              <Link
                href="/favorites"
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary-600",
                  pathname === "/favorites" ? "text-primary-600" : "text-slate-600"
                )}
              >
                Favorites
              </Link>
              <Link
                href="/messages"
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary-600",
                  pathname.startsWith("/messages") ? "text-primary-600" : "text-slate-600"
                )}
              >
                Messages
              </Link>
              {user.isAdmin && (
                <Link
                  href="/admin"
                  className="text-sm font-medium text-amber-600 transition-colors hover:text-amber-700"
                >
                  Admin
                </Link>
              )}
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user && <NotificationDropdown />}
          {user ? (
            <Link
              href="/profile"
              className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
            >
              {user.name || user.email}
            </Link>
          ) : (
            !isAuthPage && (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg bg-primary-500 px-3 py-2 text-sm font-medium text-white hover:bg-primary-600"
                >
                  Sign up
                </Link>
              </>
            )
          )}
        </div>
      </div>
    </header>
  );
}
