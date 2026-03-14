"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setLoggedIn(!!d.user))
      .catch(() => setLoggedIn(false));
  }, [pathname]);

  const navItems = [
    { href: "/", label: "Home", icon: "🏠" },
    { href: "/search", label: "Search", icon: "🔍" },
    ...(loggedIn ? [{ href: "/post", label: "Post", icon: "➕" }] : []),
    ...(loggedIn ? [{ href: "/messages", label: "Messages", icon: "💬" }] : []),
    ...(loggedIn ? [{ href: "/favorites", label: "Favorites", icon: "❤️" }] : []),
    { href: loggedIn ? "/profile" : "/login", label: loggedIn ? "Profile" : "Log in", icon: "👤" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href === "/" && pathname === "/") || (item.href === "/messages" && pathname.startsWith("/messages"));
          return (
            <Link
              key={item.href + item.label}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-lg px-4 py-2 text-xs font-medium transition-colors",
                isActive ? "text-primary-600" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
