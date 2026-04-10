"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleRegister = async () => {
        setError("");
        setMessage("");
        setLoading(true);

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
            });

            if (error) {
                setError(error.message);
                return;
            }

            if (!data.user) {
                setError("Could not create account");
                return;
            }

            setMessage("Registration successful. Check your email if confirmation is required.");

            if (data.session?.access_token) {
                localStorage.setItem("token", data.session.access_token);
                window.location.href = "/dashboard";
                return;
            }
        } catch {
            setError("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(168,85,247,0.18),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(34,211,238,0.14),transparent_30%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgba(2,6,23,0.45))]" />
            <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] bg-[size:28px_28px]" />

            <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-10 sm:px-6 md:py-14">
                <div className="grid w-full max-w-5xl items-center gap-8 lg:grid-cols-[1fr_420px]">
                    <section className="hidden lg:block">
                        <div className="max-w-xl">
                            <div className="inline-flex rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300">
                                Create your workspace
                            </div>

                            <h1 className="mt-6 text-5xl font-bold tracking-tight text-white">
                                Register and launch your ERP space
                            </h1>

                            <p className="mt-5 text-base leading-7 text-slate-300">
                                Set up your account and start managing inventory, orders,
                                finance, and personal workflow from one polished dashboard.
                            </p>

                            <div className="mt-8 grid gap-4 sm:grid-cols-3">
                                <div className="rounded-[22px] border border-white/10 bg-slate-900/60 p-4">
                                    <div className="text-sm font-semibold text-white">Fast Setup</div>
                                    <div className="mt-2 text-xs leading-5 text-slate-400">
                                        Create your account and start immediately.
                                    </div>
                                </div>

                                <div className="rounded-[22px] border border-white/10 bg-slate-900/60 p-4">
                                    <div className="text-sm font-semibold text-white">Clean UI</div>
                                    <div className="mt-2 text-xs leading-5 text-slate-400">
                                        Modern interface designed for daily use.
                                    </div>
                                </div>

                                <div className="rounded-[22px] border border-white/10 bg-slate-900/60 p-4">
                                    <div className="text-sm font-semibold text-white">Ready to Grow</div>
                                    <div className="mt-2 text-xs leading-5 text-slate-400">
                                        Built to expand into roles, admin, and reports.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section>
                        <div className="w-full rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-violet-950/10 backdrop-blur-xl sm:rounded-[32px] sm:p-8 md:p-10">
                            <div className="mb-6 inline-flex rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300">
                                Create Your Account
                            </div>

                            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                                Register
                            </h1>

                            <p className="mt-3 text-sm leading-6 text-slate-300">
                                Create your account to start using your ERP workspace.
                            </p>

                            <div className="mt-8 space-y-4">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-300">
                                        Email
                                    </label>
                                    <input
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-300">
                                        Password
                                    </label>
                                    <input
                                        placeholder="Create a password"
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                    />
                                </div>

                                <button
                                    onClick={handleRegister}
                                    disabled={loading}
                                    className="w-full rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-violet-400 hover:to-fuchsia-400 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {loading ? "Registering..." : "Create Account"}
                                </button>

                                {message && (
                                    <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                                        {message}
                                    </div>
                                )}

                                {error && (
                                    <div className="rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                                        {error}
                                    </div>
                                )}

                                <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-4">
                                    <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                                        What happens next
                                    </div>
                                    <div className="mt-2 text-sm leading-6 text-slate-300">
                                        Your account is created, your workspace is prepared, and you
                                        can begin setting up products, orders, and business settings.
                                    </div>
                                </div>

                                <p className="text-center text-sm text-slate-400">
                                    Already have an account?{" "}
                                    <Link
                                        href="/login"
                                        className="font-semibold text-violet-300 transition hover:text-violet-200"
                                    >
                                        Login
                                    </Link>
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </main>
    );
}