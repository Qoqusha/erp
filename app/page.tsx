"use client";

import Link from "next/link";

const features = [
    {
        title: "Inventory Control",
        description:
            "Track products, stock levels, pricing, and low-stock alerts in one clean view.",
    },
    {
        title: "Order Management",
        description:
            "Create, edit, filter, and monitor orders with polished status tracking.",
    },
    {
        title: "Finance & Personal",
        description:
            "Manage expenses, notes, reminders, and simple financial oversight from one workspace.",
    },
];

const highlights = ["Fast setup", "Clean dashboard", "Live insights"];

const miniBars = [68, 42, 84, 56, 74, 48, 90];

const recentActivity = [
    { label: "Order created", meta: "2 min ago", tone: "cyan" },
    { label: "Stock alert triggered", meta: "12 min ago", tone: "amber" },
    { label: "Expense added", meta: "25 min ago", tone: "violet" },
];

function toneClass(tone: "cyan" | "amber" | "violet") {
    if (tone === "amber") return "bg-amber-400";
    if (tone === "violet") return "bg-violet-400";
    return "bg-cyan-400";
}

export default function Home() {
    return (
        <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.16),transparent_28%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgba(2,6,23,0.45))]" />
            <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] bg-[size:28px_28px]" />

            <div className="relative mx-auto flex min-h-screen max-w-7xl items-center px-4 py-10 sm:px-6 md:py-14">
                <div className="grid w-full items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] xl:gap-14">
                    <section className="max-w-2xl">
                        <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-300 shadow-sm">
                            Smart inventory and finance workspace
                        </div>

                        <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
                            Bichoba ERP
                        </h1>

                        <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 md:text-lg">
                            Smart inventory, orders, and finance in one workspace built for
                            clean daily operations.
                        </p>

                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                            <Link
                                href="/login"
                                className="rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 px-6 py-3 text-center text-sm font-semibold text-white shadow-lg shadow-cyan-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-400 hover:to-blue-400"
                            >
                                Login
                            </Link>

                            <Link
                                href="/register"
                                className="rounded-2xl border border-white/10 bg-white/5 px-6 py-3 text-center text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/10"
                            >
                                Register
                            </Link>
                        </div>

                        <div className="mt-4 text-sm text-slate-500">
                            Built for demos now, ready to grow into a full business workspace.
                        </div>

                        <div className="mt-8 flex flex-wrap gap-3">
                            {highlights.map((item) => (
                                <div
                                    key={item}
                                    className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 backdrop-blur-sm"
                                >
                                    {item}
                                </div>
                            ))}
                        </div>

                        <div className="mt-10 grid gap-4 sm:grid-cols-3">
                            {features.map((feature) => (
                                <div
                                    key={feature.title}
                                    className="rounded-[22px] border border-white/10 bg-slate-900/60 p-4 shadow-lg shadow-slate-950/10 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-900/80"
                                >
                                    <div className="text-sm font-semibold text-white">
                                        {feature.title}
                                    </div>
                                    <div className="mt-2 text-xs leading-5 text-slate-400">
                                        {feature.description}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="lg:justify-self-end animate-[floatPanel_6s_ease-in-out_infinite]">
                        <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-cyan-950/10 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-white/[0.06] sm:rounded-[32px] sm:p-6">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <div className="text-sm font-semibold text-white">
                                        Workspace Snapshot
                                    </div>
                                    <div className="mt-1 text-xs text-slate-400">
                                        A clean overview for daily operations
                                    </div>
                                </div>

                                <div className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                                    Live
                                </div>
                            </div>

                            <div className="mt-6 grid grid-cols-2 gap-3">
                                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                                    <div className="text-xs text-slate-400">Revenue</div>
                                    <div className="mt-2 text-2xl font-bold text-white">$24.8k</div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                                    <div className="text-xs text-slate-400">Orders</div>
                                    <div className="mt-2 text-2xl font-bold text-white">184</div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                                    <div className="text-xs text-slate-400">Low Stock</div>
                                    <div className="mt-2 text-2xl font-bold text-amber-300">6</div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                                    <div className="text-xs text-slate-400">Notes</div>
                                    <div className="mt-2 text-2xl font-bold text-violet-300">12</div>
                                </div>
                            </div>

                            <div className="mt-4 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="text-xs text-slate-400">Performance trend</div>
                                    <div className="text-xs font-medium text-emerald-300">
                                        +12.4%
                                    </div>
                                </div>

                                <div className="mt-4 flex h-24 items-end gap-2">
                                    {miniBars.map((height, index) => (
                                        <div
                                            key={index}
                                            className="flex-1 rounded-t-xl bg-gradient-to-t from-cyan-500 via-blue-500 to-violet-500 opacity-90 animate-[pulse_3s_ease-in-out_infinite]"
                                            style={{
                                                height: `${height}%`,
                                                animationDelay: `${index * 120}ms`,
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="mt-4 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                                <div className="text-xs text-slate-400">Activity feed</div>

                                <div className="mt-3 space-y-3">
                                    {recentActivity.map((item) => (
                                        <div
                                            key={item.label}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5"
                                        >
                                            <div className="flex items-center gap-3">
                        <span
                            className={`h-2.5 w-2.5 rounded-full ${toneClass(
                                item.tone as "cyan" | "amber" | "violet"
                            )} animate-pulse`}
                        />
                                                <span className="text-sm text-slate-200">
                          {item.label}
                        </span>
                                            </div>
                                            <span className="text-xs text-slate-500">{item.meta}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="mt-4 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="text-xs text-slate-400">Why partners like it</div>
                                    <div className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300">
                                        Demo-ready
                                    </div>
                                </div>

                                <div className="mt-3 space-y-2 text-sm text-slate-300">
                                    <div>• Clean, focused UI with modern dashboard views</div>
                                    <div>• Inventory, orders, and finance in one system</div>
                                    <div>• Ready to grow into roles, admin, and reporting</div>
                                </div>
                            </div>

                            <div className="mt-4 rounded-2xl border border-cyan-400/10 bg-cyan-500/[0.06] p-4">
                                <div className="text-xs uppercase tracking-[0.18em] text-cyan-300/80">
                                    Built for growth
                                </div>
                                <div className="mt-2 text-sm leading-6 text-slate-300">
                                    Start with a polished lightweight ERP flow, then expand into
                                    advanced permissions, reporting, and admin tools.
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>npm run dev -- --hostname 0.0.0.0

            <style jsx global>{`
        @keyframes floatPanel {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-6px);
          }
        }
      `}</style>
        </main>
    );
}