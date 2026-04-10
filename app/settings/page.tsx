"use client";

import PageLoader from "@/components/PageLoader";
import Toast from "@/components/Toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import { useEffect, useState } from "react";

interface SettingsData {
    id: string;
    business_name: string;
    currency: string;
    low_stock_threshold: number;
}

export default function SettingsPage() {
    const [settings, setSettings] = useState<SettingsData | null>(null);
    const [businessName, setBusinessName] = useState("");
    const [currency, setCurrency] = useState("USD");
    const [lowStockThreshold, setLowStockThreshold] = useState("5");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [toastMessage, setToastMessage] = useState("");
    const [toastType, setToastType] = useState<"success" | "error">("success");

    const showToast = (message: string, type: "success" | "error") => {
        setToastMessage(message);
        setToastType(type);

        setTimeout(() => {
            setToastMessage("");
        }, 3000);
    };

    const fetchSettings = async () => {
        try {
            setLoading(true);

            const token = localStorage.getItem("token");

            if (!token) {
                showToast("Not logged in", "error");
                setLoading(false);
                return;
            }

            const res = await fetch("/api/settings", {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to load settings", "error");
                return;
            }

            setSettings(data);
            setBusinessName(data.business_name || "");
            setCurrency(data.currency || "USD");
            setLowStockThreshold(String(data.low_stock_threshold ?? 5));
        } catch {
            showToast("Failed to load settings", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    const saveSettings = async () => {
        if (!businessName || !currency || lowStockThreshold === "") {
            showToast("Fill all fields", "error");
            return;
        }

        if (Number(lowStockThreshold) < 0) {
            showToast("Low stock threshold cannot be negative", "error");
            return;
        }

        try {
            setSaving(true);

            const token = localStorage.getItem("token");

            const res = await fetch("/api/settings", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    business_name: businessName,
                    currency,
                    low_stock_threshold: Number(lowStockThreshold),
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to save settings", "error");
                return;
            }

            setSettings(data);
            showToast("Settings saved successfully", "success");
        } catch {
            showToast("Something went wrong", "error");
        } finally {
            setSaving(false);
        }
    };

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
                    <PageLoader title="Loading Settings" subtitle="Applying your preferences" />
                </div>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-950 text-white">
                <Navbar />

                <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage("")} />

                <div className="mx-auto max-w-7xl p-6 md:p-10">
                    <div className="max-w-3xl animate-[fadeIn_.45s_ease-out] rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-cyan-950/10 backdrop-blur-xl md:p-8">
                        <div className="mb-8">
                            <div className="inline-flex rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300">
                                Workspace Preferences
                            </div>
                            <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
                                Settings
                            </h1>
                            <p className="mt-2 text-slate-400">
                                Manage your business branding, currency, and inventory warning preferences.
                            </p>
                        </div>

                        <div className="grid gap-5">
                            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Business Name
                                </label>
                                <input
                                    value={businessName}
                                    onChange={(e) => setBusinessName(e.target.value)}
                                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                    placeholder="My Business"
                                />
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Currency
                                </label>
                                <select
                                    value={currency}
                                    onChange={(e) => setCurrency(e.target.value)}
                                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                >
                                    <option value="USD" className="text-black">
                                        USD
                                    </option>
                                    <option value="GEL" className="text-black">
                                        GEL
                                    </option>
                                    <option value="EUR" className="text-black">
                                        EUR
                                    </option>
                                </select>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Low Stock Threshold
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    value={lowStockThreshold}
                                    onChange={(e) => setLowStockThreshold(e.target.value)}
                                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                    placeholder="5"
                                />
                                <p className="mt-2 text-xs text-slate-500">
                                    Products at or below this number are marked as low stock.
                                </p>
                            </div>

                            <button
                                onClick={saveSettings}
                                disabled={saving}
                                className="w-fit rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-400 hover:to-violet-400 disabled:opacity-50"
                            >
                                {saving ? "Saving..." : "Save Settings"}
                            </button>
                        </div>
                    </div>
                </div>

                <style jsx global>{`
                    @keyframes fadeIn {
                        from {
                            opacity: 0;
                            transform: translateY(12px);
                        }
                        to {
                            opacity: 1;
                            transform: translateY(0);
                        }
                    }
                `}</style>
            </div>
        </ProtectedRoute>
    );
}