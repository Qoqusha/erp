"use client";

import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import PageLoader from "@/components/PageLoader";
import Toast from "@/components/Toast";
import { useEffect, useMemo, useState } from "react";

interface SettingsData {
    business_name: string;
    currency: string;
    low_stock_threshold: number;
}

interface Product {
    id: string;
    stock: number;
}

interface Order {
    id: string;
    total: number;
    status: "pending" | "completed" | "canceled";
}

interface PersonalResponse {
    profiles?: Array<{ id: string }>;
    expenses?: Array<{ id: string }>;
    notes?: Array<{ id: string; is_done: boolean }>;
}

interface UserProfile {
    id: string;
    email: string;
    role: string;
    business_name: string;
    nickname: string | null;
    created_at: string | null;
    updated_at: string | null;
}

function StatCard({
                      title,
                      value,
                      subtitle,
                      accentClass,
                  }: {
    title: string;
    value: string | number;
    subtitle?: string;
    accentClass: string;
}) {
    return (
        <div className="rounded-[24px] border border-white/10 bg-white/5 p-4 shadow-xl backdrop-blur-sm md:rounded-[28px] md:p-5">
            <div className={`mb-4 h-1.5 w-14 rounded-full md:w-16 ${accentClass}`} />
            <div className="text-sm text-slate-400">{title}</div>
            <div className="mt-2 text-2xl font-bold text-white md:text-3xl">{value}</div>
            {subtitle && <div className="mt-2 text-xs text-slate-500">{subtitle}</div>}
        </div>
    );
}

function LinkCard({
                      href,
                      title,
                      description,
                      tone,
                  }: {
    href: string;
    title: string;
    description: string;
    tone: "cyan" | "violet" | "emerald";
}) {
    const toneMap = {
        cyan: "hover:border-cyan-400/20 hover:bg-cyan-500/10",
        violet: "hover:border-violet-400/20 hover:bg-violet-500/10",
        emerald: "hover:border-emerald-400/20 hover:bg-emerald-500/10",
    };

    return (
        <Link
            href={href}
            className={`block rounded-2xl border border-white/10 bg-slate-900/60 p-4 transition duration-200 ${toneMap[tone]}`}
        >
            <div className="text-sm font-semibold text-white">{title}</div>
            <div className="mt-1 text-sm text-slate-400">{description}</div>
        </Link>
    );
}

export default function ProfilePage() {
    const [loading, setLoading] = useState(true);
    const [settings, setSettings] = useState<SettingsData | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [personal, setPersonal] = useState<PersonalResponse | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);

    const [nicknameInput, setNicknameInput] = useState("");
    const [savingNickname, setSavingNickname] = useState(false);

    const [toastMessage, setToastMessage] = useState("");
    const [toastType, setToastType] = useState<"success" | "error">("success");

    const showToast = (message: string, type: "success" | "error") => {
        setToastMessage(message);
        setToastType(type);
        setTimeout(() => setToastMessage(""), 3000);
    };

    useEffect(() => {
        const fetchAll = async () => {
            try {
                setLoading(true);

                const token = localStorage.getItem("token");
                if (!token) {
                    showToast("Not logged in", "error");
                    setLoading(false);
                    return;
                }

                const headers = {
                    Authorization: `Bearer ${token}`,
                };

                const [profileRes, settingsRes, productsRes, ordersRes, personalRes] =
                    await Promise.all([
                        fetch("/api/profile", { headers, cache: "no-store" }),
                        fetch("/api/settings", { headers, cache: "no-store" }),
                        fetch("/api/products", { headers, cache: "no-store" }),
                        fetch("/api/orders", { headers, cache: "no-store" }),
                        fetch("/api/personal", { headers, cache: "no-store" }),
                    ]);

                const [profileData, settingsData, productsData, ordersData, personalData] =
                    await Promise.all([
                        profileRes.json(),
                        settingsRes.json(),
                        productsRes.json(),
                        ordersRes.json(),
                        personalRes.json(),
                    ]);

                if (profileRes.ok) {
                    setProfile(profileData);
                    setNicknameInput(profileData.nickname || "");
                }
                if (settingsRes.ok) setSettings(settingsData);
                if (productsRes.ok) setProducts(productsData);
                if (ordersRes.ok) setOrders(ordersData);
                if (personalRes.ok) setPersonal(personalData);
            } catch {
                showToast("Failed to load profile", "error");
            } finally {
                setLoading(false);
            }
        };

        fetchAll();
    }, []);

    const saveNickname = async () => {
        try {
            setSavingNickname(true);

            const token = localStorage.getItem("token");
            if (!token) {
                showToast("Not logged in", "error");
                return;
            }

            const res = await fetch("/api/profile", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    nickname: nicknameInput,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to save nickname", "error");
                return;
            }

            setProfile(data);
            setNicknameInput(data.nickname || "");
            showToast("Nickname updated successfully", "success");
        } catch {
            showToast("Something went wrong", "error");
        } finally {
            setSavingNickname(false);
        }
    };

    const currencySymbol =
        settings?.currency === "USD"
            ? "$"
            : settings?.currency === "EUR"
                ? "€"
                : settings?.currency === "GEL"
                    ? "₾"
                    : settings?.currency || "$";

    const totalRevenue = useMemo(
        () => orders.reduce((sum, order) => sum + Number(order.total || 0), 0),
        [orders]
    );

    const pendingOrders = useMemo(
        () => orders.filter((order) => order.status === "pending").length,
        [orders]
    );

    const totalStock = useMemo(
        () => products.reduce((sum, product) => sum + Number(product.stock || 0), 0),
        [products]
    );

    const peopleCount = personal?.profiles?.length || 0;
    const notesCount = personal?.notes?.length || 0;
    const doneNotes = personal?.notes?.filter((n) => n.is_done).length || 0;

    const createdDate = profile?.created_at
        ? new Date(profile.created_at).toLocaleDateString()
        : "—";

    const roleLabel =
        profile?.role?.charAt(0).toUpperCase() + (profile?.role?.slice(1) || "");

    const displayName = profile?.nickname?.trim() || profile?.email || "User";

    if (loading) {
        return (
            <ProtectedRoute>
                <div className="min-h-screen bg-slate-950 text-white">
                    <Navbar />
                    <Toast
                        message={toastMessage}
                        type={toastType}
                        onClose={() => setToastMessage("")}
                    />
                    <PageLoader title="Loading Profile" subtitle="Preparing your account overview" />
                </div>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-950 text-white">
                <Navbar />

                <Toast
                    message={toastMessage}
                    type={toastType}
                    onClose={() => setToastMessage("")}
                />

                <div className="mx-auto max-w-7xl space-y-6 p-4 md:space-y-8 md:p-10">
                    <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-cyan-950/10 backdrop-blur-xl md:rounded-[34px] md:p-8">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.14),transparent_28%)]" />
                        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <div>
                                <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-300">
                                    Account Profile
                                </div>
                                <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-5xl">
                                    {displayName}
                                </h1>
                                <p className="mt-3 max-w-2xl text-sm text-slate-300 md:text-base">
                                    Your account identity, workspace summary, and quick access tools.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <div className="rounded-full border border-cyan-400/15 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-300">
                                    Workspace: {profile?.business_name || settings?.business_name || "My Business"}
                                </div>
                                <div className="rounded-full border border-violet-400/15 bg-violet-500/10 px-3 py-1.5 text-xs text-violet-300">
                                    Role: {roleLabel || "User"}
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="Revenue"
                            value={`${currencySymbol}${totalRevenue}`}
                            subtitle="Total order value"
                            accentClass="bg-gradient-to-r from-cyan-400 to-blue-500"
                        />
                        <StatCard
                            title="Pending Orders"
                            value={pendingOrders}
                            subtitle="Orders still in progress"
                            accentClass="bg-gradient-to-r from-amber-400 to-orange-500"
                        />
                        <StatCard
                            title="People"
                            value={peopleCount}
                            subtitle="Tracked personal profiles"
                            accentClass="bg-gradient-to-r from-violet-400 to-fuchsia-500"
                        />
                        <StatCard
                            title="Stock Units"
                            value={totalStock}
                            subtitle="Total inventory count"
                            accentClass="bg-gradient-to-r from-emerald-400 to-teal-500"
                        />
                    </section>

                    <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                        <div className="rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-violet-950/10 backdrop-blur-xl md:rounded-[32px] md:p-6">
                            <h2 className="text-xl font-bold md:text-2xl">Account Details</h2>
                            <p className="mt-1 text-sm text-slate-400">
                                Real information attached to your registered account.
                            </p>

                            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 sm:col-span-2">
                                    <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                                        Chat Nickname
                                    </div>
                                    <div className="mt-2 text-sm text-slate-400">
                                        This name will be shown in chat instead of your email.
                                    </div>

                                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                                        <input
                                            value={nicknameInput}
                                            onChange={(e) => setNicknameInput(e.target.value)}
                                            placeholder="Set your nickname"
                                            maxLength={30}
                                            className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                        />

                                        <button
                                            onClick={saveNickname}
                                            disabled={savingNickname}
                                            className="rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-400 hover:to-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {savingNickname ? "Saving..." : "Save"}
                                        </button>
                                    </div>

                                    <div className="mt-3 text-xs text-slate-500">
                                        Current display name: {displayName}
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                                    <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                                        Email
                                    </div>
                                    <div className="mt-2 break-all text-lg font-semibold text-white">
                                        {profile?.email || "—"}
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                                    <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                                        Role
                                    </div>
                                    <div className="mt-2 text-lg font-semibold text-white">
                                        {roleLabel || "User"}
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                                    <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                                        Business Name
                                    </div>
                                    <div className="mt-2 text-lg font-semibold text-white">
                                        {profile?.business_name || settings?.business_name || "My Business"}
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                                    <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                                        Joined
                                    </div>
                                    <div className="mt-2 text-lg font-semibold text-white">
                                        {createdDate}
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                                    <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                                        Currency
                                    </div>
                                    <div className="mt-2 text-lg font-semibold text-white">
                                        {settings?.currency || "USD"}
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                                    <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                                        Notes Completed
                                    </div>
                                    <div className="mt-2 text-lg font-semibold text-white">
                                        {doneNotes} / {notesCount}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-cyan-950/10 backdrop-blur-xl md:rounded-[32px] md:p-6">
                            <h2 className="text-xl font-bold md:text-2xl">Quick Access</h2>
                            <p className="mt-1 text-sm text-slate-400">
                                Jump into the main areas of your workspace.
                            </p>

                            <div className="mt-6 space-y-3">
                                <LinkCard
                                    href="/settings"
                                    title="Settings"
                                    description="Update business name, currency, and stock rules."
                                    tone="cyan"
                                />
                                <LinkCard
                                    href="/dashboard"
                                    title="Dashboard"
                                    description="See your full business and personal overview."
                                    tone="violet"
                                />
                                <LinkCard
                                    href="/personal"
                                    title="Personal"
                                    description="Manage your profiles, notes, reminders, and expenses."
                                    tone="emerald"
                                />
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </ProtectedRoute>
    );
}