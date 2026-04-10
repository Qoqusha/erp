"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const links = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/inventory", label: "Inventory" },
    { href: "/orders", label: "Orders" },
    { href: "/personal", label: "Personal" },
    { href: "/chat", label: "Chat" },
];
export default function Navbar() {
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const menuRef = useRef<HTMLDivElement | null>(null);

    const handleLogout = () => {
        localStorage.removeItem("token");
        window.location.href = "/login";
    };

    useEffect(() => {
        const checkAdmin = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    setIsAdmin(false);
                    return;
                }

                const res = await fetch("/api/admin/me", {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    cache: "no-store",
                });

                if (!res.ok) {
                    setIsAdmin(false);
                    return;
                }

                const data = await res.json();
                setIsAdmin(Boolean(data.is_admin));
            } catch {
                setIsAdmin(false);
            }
        };

        checkAdmin();
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (!menuRef.current) return;
            if (!menuRef.current.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const linkClass = (href: string) =>
        `shrink-0 rounded-2xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
            pathname === href
                ? "bg-white/10 text-white ring-1 ring-white/10 shadow-sm"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
        }`;

    const dropdownItemClass = (active?: boolean) =>
        `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
            active
                ? "bg-cyan-500/10 text-cyan-300"
                : "text-slate-200 hover:bg-white/5 hover:text-white"
        }`;

    return (
        <div className="sticky top-0 z-40 w-full border-b border-white/10 bg-slate-950/75 backdrop-blur-xl">
            <div className="mx-auto max-w-7xl px-4 py-3 md:px-6">
                <div className="flex items-center gap-3">
                    <div className="-mx-1 min-w-0 flex-1 overflow-x-auto pb-1 no-scrollbar">
                        <div className="flex min-w-max items-center gap-2 px-1">
                            {links.map((link) => (
                                <Link key={link.href} href={link.href} className={linkClass(link.href)}>
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="relative shrink-0" ref={menuRef}>
                        <button
                            onClick={() => setMenuOpen((prev) => !prev)}
                            aria-label="Open profile menu"
                            aria-expanded={menuOpen}
                            className="group flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-200 shadow-lg backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/20 hover:bg-white/10 hover:text-white"
                        >
              <span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-slate-900/80">
                <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 text-slate-200 transition group-hover:text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                  <path d="M20 21a8 8 0 0 0-16 0" />
                  <circle cx="12" cy="8" r="4" />
                </svg>
              </span>
                        </button>

                        <div
                            className={`absolute right-0 mt-3 w-56 origin-top-right rounded-2xl border border-white/10 bg-slate-950/95 p-2 shadow-2xl shadow-cyan-950/20 backdrop-blur-2xl transition-all duration-200 ${
                                menuOpen
                                    ? "pointer-events-auto translate-y-0 opacity-100"
                                    : "pointer-events-none -translate-y-1 opacity-0"
                            }`}
                        >
                            <div className="mb-2 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-3">
                                <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                                    Account
                                </div>
                                <div className="mt-1 text-sm font-semibold text-white">
                                    Workspace Menu
                                </div>
                            </div>

                            <div className="space-y-1">
                                <Link
                                    href="/profile"
                                    onClick={() => setMenuOpen(false)}
                                    className={dropdownItemClass(pathname === "/profile")}
                                >
                                    <span className="text-base">👤</span>
                                    <span>Profile</span>
                                </Link>

                                {isAdmin && (
                                    <Link
                                        href="/admin"
                                        onClick={() => setMenuOpen(false)}
                                        className={dropdownItemClass(pathname === "/admin")}
                                    >
                                        <span className="text-base">🛡️</span>
                                        <span>Admin</span>
                                    </Link>
                                )}

                                <Link
                                    href="/settings"
                                    onClick={() => setMenuOpen(false)}
                                    className={dropdownItemClass(pathname === "/settings")}
                                >
                                    <span className="text-base">⚙️</span>
                                    <span>Settings</span>
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
                                >
                                    <span className="text-base">↩</span>
                                    <span>Logout</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}