"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import PageLoader from "@/components/PageLoader";
import EmptyState from "@/components/EmptyState";
import { useEffect, useMemo, useState } from "react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    PieChart,
    Pie,
    Cell,
} from "recharts";

interface Profile {
    id: string;
    name: string;
    monthly_salary: number;
}

interface PerPersonExpense {
    id: string;
    name: string;
    monthly_salary: number;
    total_expenses: number;
    available_money: number;
}

interface Note {
    id: string;
    person_id: string | null;
    title: string;
    content: string | null;
    note_date: string;
    reminder_date: string | null;
    is_done: boolean;
    created_at: string;
}

interface RecentOrder {
    id: string;
    total: number;
    quantity: number;
    created_at: string;
    product_name: string;
}

interface LowStockProduct {
    id: string;
    name: string;
    stock: number;
}

interface DashboardData {
    settings: {
        business_name: string;
        currency: string;
        low_stock_threshold: number;
    };
    personal: {
        totalBudget: number;
        moneySpent: number;
        moneyAvailable: number;
        monthlySpending: number;
        profiles: Profile[];
        perPersonExpenses: PerPersonExpense[];
        notes: Note[];
    };
    orders: {
        totalRevenue: number;
        totalOrders: number;
        totalProducts: number;
        totalStock: number;
        recentOrders: RecentOrder[];
        lowStockProducts: LowStockProduct[];
    };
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
        <div className="group rounded-[24px] border border-white/10 bg-white/5 p-4 shadow-xl backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:bg-white/[0.07] md:rounded-[28px] md:p-5">
            <div className={`mb-4 h-1.5 w-14 rounded-full md:w-16 ${accentClass}`} />
            <div className="text-sm text-slate-400">{title}</div>
            <div className="mt-2 text-2xl font-bold text-white md:text-3xl">{value}</div>
            {subtitle && <div className="mt-2 text-xs text-slate-500">{subtitle}</div>}
        </div>
    );
}

function InfoCard({
                      title,
                      value,
                      description,
                      tone,
                  }: {
    title: string;
    value: string | number;
    description: string;
    tone: "cyan" | "violet" | "emerald" | "amber" | "red";
}) {
    const toneMap = {
        cyan: "border-cyan-400/15 bg-cyan-500/10 text-cyan-300",
        violet: "border-violet-400/15 bg-violet-500/10 text-violet-300",
        emerald: "border-emerald-400/15 bg-emerald-500/10 text-emerald-300",
        amber: "border-amber-400/15 bg-amber-500/10 text-amber-300",
        red: "border-red-400/15 bg-red-500/10 text-red-300",
    };

    return (
        <div className={`rounded-[20px] border p-4 md:rounded-[24px] md:p-5 ${toneMap[tone]}`}>
            <div className="text-[11px] font-medium uppercase tracking-[0.18em] opacity-80 md:text-xs">
                {title}
            </div>
            <div className="mt-3 text-xl font-bold md:text-2xl">{value}</div>
            <div className="mt-2 text-sm opacity-80">{description}</div>
        </div>
    );
}

function ChartCard({
                       title,
                       subtitle,
                       children,
                   }: {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="rounded-[24px] border border-white/10 bg-slate-900/60 p-4 shadow-lg shadow-slate-950/20 md:rounded-[28px] md:p-5">
            <div className="mb-4">
                <h3 className="text-base font-semibold text-white md:text-lg">{title}</h3>
                {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
            </div>
            {children}
        </div>
    );
}

function CustomTooltip({
                           active,
                           payload,
                           label,
                           currencySymbol,
                       }: {
    active?: boolean;
    payload?: Array<{ value: number; name?: string; dataKey?: string; color?: string }>;
    label?: string;
    currencySymbol: string;
}) {
    if (!active || !payload || payload.length === 0) return null;

    return (
        <div className="rounded-2xl border border-white/10 bg-slate-950/95 px-4 py-3 text-sm shadow-2xl shadow-cyan-950/20 backdrop-blur-xl">
            {label && <div className="mb-2 font-semibold text-white">{label}</div>}

            <div className="space-y-1.5">
                {payload.map((item, index) => (
                    <div key={index} className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
              <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color || "#38bdf8" }}
              />
                            <span className="capitalize text-slate-300">
                {item.name || item.dataKey || "Value"}
              </span>
                        </div>
                        <span className="font-semibold text-white">
              {typeof item.value === "number" ? `${currencySymbol}${item.value}` : item.value}
            </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function DashboardPage() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            if (!token) {
                setError("Not logged in");
                setLoading(false);
                return;
            }

            const res = await fetch("/api/dashboard", {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
            });

            const result = await res.json();

            if (!res.ok) {
                setError(result.error || "Failed to load dashboard");
                setLoading(false);
                return;
            }

            setData(result);
        } catch {
            setError("Failed to load dashboard");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const currencySymbol =
        data?.settings.currency === "USD"
            ? "$"
            : data?.settings.currency === "EUR"
                ? "€"
                : data?.settings.currency === "GEL"
                    ? "₾"
                    : data?.settings.currency || "$";

    const derived = useMemo(() => {
        if (!data) return null;

        const doneNotes = data.personal.notes.filter((note) => note.is_done).length;
        const pendingNotes = data.personal.notes.filter((note) => !note.is_done).length;

        const topExpensePerson =
            [...data.personal.perPersonExpenses].sort(
                (a, b) => b.total_expenses - a.total_expenses
            )[0] || null;

        const latestOrder = data.orders.recentOrders[0] || null;

        return {
            doneNotes,
            pendingNotes,
            topExpensePerson,
            latestOrder,
            budgetChart: [
                { name: "Spent", value: data.personal.moneySpent, fill: "#22c55e" },
                { name: "Available", value: data.personal.moneyAvailable, fill: "#38bdf8" },
                { name: "Monthly", value: data.personal.monthlySpending, fill: "#a855f7" },
            ],
            noteChart: [
                { name: "Done", value: doneNotes, fill: "#22c55e" },
                { name: "Pending", value: pendingNotes, fill: "#f59e0b" },
            ],
            topPeopleChart: [...data.personal.perPersonExpenses]
                .sort((a, b) => b.total_expenses - a.total_expenses)
                .slice(0, 6)
                .map((person) => ({
                    name: person.name,
                    expenses: person.total_expenses,
                })),
            lowStockChart: data.orders.lowStockProducts.slice(0, 6).map((product) => ({
                name: product.name,
                stock: product.stock,
            })),
        };
    }, [data]);

    if (loading) {
        return (
            <ProtectedRoute>
                <div className="min-h-screen bg-slate-950 text-white">
                    <Navbar />
                    <PageLoader title="Loading Dashboard" subtitle="Building your overview" />
                </div>
            </ProtectedRoute>
        );
    }

    if (error) {
        return (
            <ProtectedRoute>
                <div className="min-h-screen bg-slate-950 text-white">
                    <Navbar />
                    <div className="mx-auto max-w-4xl p-6 md:p-10">
                        <EmptyState
                            icon="⚠️"
                            title="Dashboard unavailable"
                            description={error}
                        />
                    </div>
                </div>
            </ProtectedRoute>
        );
    }

    if (!data || !derived) {
        return (
            <ProtectedRoute>
                <div className="min-h-screen bg-slate-950 text-white">
                    <Navbar />
                    <div className="mx-auto max-w-4xl p-6 md:p-10">
                        <EmptyState
                            icon="📊"
                            title="No dashboard data yet"
                            description="Once products, orders, expenses, and notes are added, your dashboard overview will appear here."
                        />
                    </div>
                </div>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-950 text-white">
                <Navbar />

                <div className="mx-auto max-w-7xl space-y-6 p-4 md:space-y-8 md:p-10">
                    <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-cyan-950/10 backdrop-blur-xl md:rounded-[34px] md:p-8">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.14),transparent_28%)]" />
                        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <div>
                                <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-300">
                                    Live Workspace Overview
                                </div>
                                <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-5xl">
                                    {data.settings.business_name} Dashboard
                                </h1>
                                <p className="mt-3 max-w-2xl text-sm text-slate-300 md:text-base">
                                    Revenue, spending, stock health, reminders, and recent activity in one clean view.
                                </p>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <InfoCard
                                    title="Pending Notes"
                                    value={derived.pendingNotes}
                                    description="Tasks and reminders still waiting"
                                    tone={derived.pendingNotes > 0 ? "amber" : "emerald"}
                                />
                                <InfoCard
                                    title="Low Stock Alerts"
                                    value={data.orders.lowStockProducts.length}
                                    description={`Threshold: ${data.settings.low_stock_threshold}`}
                                    tone={data.orders.lowStockProducts.length > 0 ? "red" : "cyan"}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="Total Revenue"
                            value={`${currencySymbol}${data.orders.totalRevenue}`}
                            subtitle="Business income"
                            accentClass="bg-gradient-to-r from-cyan-400 to-blue-500"
                        />
                        <StatCard
                            title="Money Available"
                            value={`${currencySymbol}${data.personal.moneyAvailable}`}
                            subtitle="Current personal balance"
                            accentClass="bg-gradient-to-r from-emerald-400 to-teal-500"
                        />
                        <StatCard
                            title="Total Orders"
                            value={data.orders.totalOrders}
                            subtitle="All created orders"
                            accentClass="bg-gradient-to-r from-violet-400 to-fuchsia-500"
                        />
                        <StatCard
                            title="Tracked People"
                            value={data.personal.profiles.length}
                            subtitle="Profiles in workspace"
                            accentClass="bg-gradient-to-r from-amber-400 to-orange-500"
                        />
                    </section>

                    <section className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:gap-8">
                        <div className="rounded-[28px] border border-white/10 bg-white/5 p-4 shadow-2xl shadow-violet-950/10 backdrop-blur-xl md:rounded-[32px] md:p-6">
                            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div>
                                    <h2 className="text-xl font-bold md:text-2xl">Personal Overview</h2>
                                    <p className="mt-1 text-sm text-slate-400">
                                        Budget, expenses, people, and reminders
                                    </p>
                                </div>
                                <div className="rounded-full border border-violet-400/15 bg-violet-500/10 px-3 py-1 text-xs text-violet-300 w-fit">
                                    Personal
                                </div>
                            </div>

                            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <StatCard
                                    title="Total Budget"
                                    value={`${currencySymbol}${data.personal.totalBudget}`}
                                    accentClass="bg-gradient-to-r from-cyan-400 to-blue-500"
                                />
                                <StatCard
                                    title="Money Spent"
                                    value={`${currencySymbol}${data.personal.moneySpent}`}
                                    accentClass="bg-gradient-to-r from-red-400 to-rose-500"
                                />
                                <StatCard
                                    title="Monthly Spending"
                                    value={`${currencySymbol}${data.personal.monthlySpending}`}
                                    accentClass="bg-gradient-to-r from-violet-400 to-fuchsia-500"
                                />
                                <StatCard
                                    title="Done Notes"
                                    value={derived.doneNotes}
                                    accentClass="bg-gradient-to-r from-emerald-400 to-teal-500"
                                />
                            </div>

                            <div className="mb-6">
                                <InfoCard
                                    title="Top Expense Person"
                                    value={derived.topExpensePerson?.name || "No data yet"}
                                    description={
                                        derived.topExpensePerson
                                            ? `${currencySymbol}${derived.topExpensePerson.total_expenses} spent`
                                            : "Add expenses to see who is spending the most."
                                    }
                                    tone="violet"
                                />
                            </div>

                            <div className="grid gap-6">
                                <ChartCard
                                    title="Budget Breakdown"
                                    subtitle="Spending, available balance, and monthly overview"
                                >
                                    <div className="mb-4 flex flex-wrap gap-2">
                                        {derived.budgetChart.map((item) => (
                                            <div
                                                key={item.name}
                                                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300"
                                            >
                        <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: item.fill }}
                        />
                                                {item.name}
                                            </div>
                                        ))}
                                    </div>

                                    <div className="h-64 md:h-72">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={derived.budgetChart} barCategoryGap={24}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.7} />
                                                <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                                                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                                                <Tooltip
                                                    content={<CustomTooltip currencySymbol={currencySymbol} />}
                                                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                                                    wrapperStyle={{ outline: "none" }}
                                                />
                                                <Bar dataKey="value" radius={[12, 12, 0, 0]} activeBar={{ fill: "#67e8f9" }}>
                                                    {derived.budgetChart.map((entry) => (
                                                        <Cell key={entry.name} fill={entry.fill} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </ChartCard>

                                <ChartCard
                                    title="Notes Status"
                                    subtitle="Done vs pending reminders and tasks"
                                >
                                    <div className="mb-4 flex flex-wrap gap-2">
                                        {derived.noteChart.map((item) => (
                                            <div
                                                key={item.name}
                                                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300"
                                            >
                        <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: item.fill }}
                        />
                                                {item.name}
                                            </div>
                                        ))}
                                    </div>

                                    <div className="h-64 md:h-72">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={derived.noteChart}
                                                    dataKey="value"
                                                    nameKey="name"
                                                    outerRadius={95}
                                                    innerRadius={52}
                                                    paddingAngle={4}
                                                    stroke="rgba(255,255,255,0.12)"
                                                    strokeWidth={1.5}
                                                    label
                                                >
                                                    {derived.noteChart.map((entry) => (
                                                        <Cell key={entry.name} fill={entry.fill} />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    content={<CustomTooltip currencySymbol={currencySymbol} />}
                                                    wrapperStyle={{ outline: "none" }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                </ChartCard>

                                <ChartCard
                                    title="Top People by Expenses"
                                    subtitle="Highest-spending profiles at a glance"
                                >
                                    <div className="h-72 md:h-80">
                                        {derived.topPeopleChart.length === 0 ? (
                                            <EmptyState
                                                icon="👤"
                                                title="No expense profiles yet"
                                                description="Once people and expenses are added, the chart will appear here."
                                                compact
                                            />
                                        ) : (
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={derived.topPeopleChart} barCategoryGap={22}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.7} />
                                                    <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                                                    <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                                                    <Tooltip
                                                        content={<CustomTooltip currencySymbol={currencySymbol} />}
                                                        cursor={{ fill: "rgba(255,255,255,0.04)" }}
                                                        wrapperStyle={{ outline: "none" }}
                                                    />
                                                    <Bar
                                                        dataKey="expenses"
                                                        fill="#a855f7"
                                                        radius={[12, 12, 0, 0]}
                                                        activeBar={{ fill: "#c084fc" }}
                                                    />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        )}
                                    </div>
                                </ChartCard>
                            </div>
                        </div>

                        <div className="rounded-[28px] border border-white/10 bg-white/5 p-4 shadow-2xl shadow-cyan-950/10 backdrop-blur-xl md:rounded-[32px] md:p-6">
                            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div>
                                    <h2 className="text-xl font-bold md:text-2xl">Orders Overview</h2>
                                    <p className="mt-1 text-sm text-slate-400">
                                        Revenue, stock pressure, and recent activity
                                    </p>
                                </div>
                                <div className="rounded-full border border-cyan-400/15 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300 w-fit">
                                    Business
                                </div>
                            </div>

                            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <StatCard
                                    title="Revenue"
                                    value={`${currencySymbol}${data.orders.totalRevenue}`}
                                    accentClass="bg-gradient-to-r from-cyan-400 to-blue-500"
                                />
                                <StatCard
                                    title="Products"
                                    value={data.orders.totalProducts}
                                    accentClass="bg-gradient-to-r from-violet-400 to-fuchsia-500"
                                />
                                <StatCard
                                    title="Stock Units"
                                    value={data.orders.totalStock}
                                    accentClass="bg-gradient-to-r from-emerald-400 to-teal-500"
                                />
                                <StatCard
                                    title="Orders"
                                    value={data.orders.totalOrders}
                                    accentClass="bg-gradient-to-r from-amber-400 to-orange-500"
                                />
                            </div>

                            <div className="mb-6">
                                <InfoCard
                                    title="Latest Order"
                                    value={derived.latestOrder?.product_name || "No orders yet"}
                                    description={
                                        derived.latestOrder
                                            ? `${currencySymbol}${derived.latestOrder.total} • Qty ${derived.latestOrder.quantity}`
                                            : "Create an order and it will show up here."
                                    }
                                    tone="cyan"
                                />
                            </div>

                            <div className="grid gap-6">
                                <ChartCard
                                    title="Low Stock Products"
                                    subtitle={`Anything at or below ${data.settings.low_stock_threshold} is flagged`}
                                >
                                    <div className="h-64 md:h-72">
                                        {derived.lowStockChart.length === 0 ? (
                                            <div className="flex h-full items-center justify-center">
                                                <div className="w-full max-w-md">
                                                    <EmptyState
                                                        icon="📦"
                                                        title="No low stock products"
                                                        description="Everything is stocked above your current alert threshold."
                                                        compact
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={derived.lowStockChart} barCategoryGap={26}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.7} />
                                                    <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                                                    <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                                                    <Tooltip
                                                        content={<CustomTooltip currencySymbol={currencySymbol} />}
                                                        cursor={{ fill: "rgba(255,255,255,0.04)" }}
                                                        wrapperStyle={{ outline: "none" }}
                                                    />
                                                    <Bar
                                                        dataKey="stock"
                                                        fill="#fb7185"
                                                        radius={[12, 12, 0, 0]}
                                                        activeBar={{ fill: "#fda4af" }}
                                                    />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        )}
                                    </div>
                                </ChartCard>

                                <ChartCard
                                    title="Recent Orders"
                                    subtitle={`${data.orders.recentOrders.length} shown`}
                                >
                                    <div className="space-y-3">
                                        {data.orders.recentOrders.length === 0 ? (
                                            <EmptyState
                                                icon="🛒"
                                                title="No recent orders yet"
                                                description="Once your first orders are created, they will appear here."
                                                compact
                                            />
                                        ) : (
                                            data.orders.recentOrders.map((order) => (
                                                <div
                                                    key={order.id}
                                                    className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 transition duration-200 hover:bg-white/[0.04]"
                                                >
                                                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                                        <div className="font-semibold">{order.product_name}</div>
                                                        <div className="text-sm font-semibold text-emerald-400">
                                                            {currencySymbol}
                                                            {order.total}
                                                        </div>
                                                    </div>

                                                    <div className="mt-2 text-xs text-slate-400">
                                                        Quantity: {order.quantity} • {new Date(order.created_at).toLocaleString()}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </ChartCard>

                                <ChartCard
                                    title="Quick Status"
                                    subtitle="Fast business health snapshot"
                                >
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <InfoCard
                                            title="Low Stock"
                                            value={data.orders.lowStockProducts.length}
                                            description="Products that need restocking"
                                            tone={data.orders.lowStockProducts.length > 0 ? "red" : "emerald"}
                                        />
                                        <InfoCard
                                            title="Healthy Stock"
                                            value={Math.max(
                                                data.orders.totalProducts - data.orders.lowStockProducts.length,
                                                0
                                            )}
                                            description="Products above threshold"
                                            tone="emerald"
                                        />
                                    </div>
                                </ChartCard>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </ProtectedRoute>
    );
}