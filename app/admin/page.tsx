"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import PageLoader from "@/components/PageLoader";
import Toast from "@/components/Toast";
import EmptyState from "@/components/EmptyState";
import { useEffect, useMemo, useState } from "react";

interface AdminUser {
    id: string;
    email: string;
    role: string;
    business_name: string;
    created_at: string | null;
    updated_at: string | null;
}

function StatCard({
                      title,
                      value,
                      subtitle,
                  }: {
    title: string;
    value: string | number;
    subtitle?: string;
}) {
    return (
        <div className="rounded-[24px] border border-white/10 bg-white/5 p-4 shadow-xl backdrop-blur-sm md:rounded-[28px] md:p-5">
            <div className="text-sm text-slate-400">{title}</div>
            <div className="mt-2 text-2xl font-bold text-white md:text-3xl">{value}</div>
            {subtitle && <div className="mt-2 text-xs text-slate-500">{subtitle}</div>}
        </div>
    );
}

export default function AdminPage() {
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [checkingAdmin, setCheckingAdmin] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const [search, setSearch] = useState("");
    const [savingUserId, setSavingUserId] = useState<string | null>(null);

    const [toastMessage, setToastMessage] = useState("");
    const [toastType, setToastType] = useState<"success" | "error">("success");

    const showToast = (message: string, type: "success" | "error") => {
        setToastMessage(message);
        setToastType(type);
        setTimeout(() => setToastMessage(""), 3000);
    };

    const fetchAdminState = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                setCheckingAdmin(false);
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
                setCheckingAdmin(false);
                return;
            }

            const data = await res.json();
            setIsAdmin(Boolean(data.is_admin));
        } catch {
            setIsAdmin(false);
        } finally {
            setCheckingAdmin(false);
        }
    };

    const fetchUsers = async () => {
        try {
            setLoading(true);

            const token = localStorage.getItem("token");
            if (!token) return;

            const res = await fetch("/api/admin/users", {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to load users", "error");
                return;
            }

            setUsers(data || []);
        } catch {
            showToast("Failed to load users", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdminState();
    }, []);

    useEffect(() => {
        if (isAdmin) {
            fetchUsers();
        }
    }, [isAdmin]);

    const updateRole = async (userId: string, role: string) => {
        try {
            setSavingUserId(userId);

            const token = localStorage.getItem("token");
            if (!token) return;

            const res = await fetch("/api/admin/users", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    user_id: userId,
                    role,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to update role", "error");
                return;
            }

            setUsers((prev) =>
                prev.map((user) => (user.id === userId ? { ...user, role: data.role } : user))
            );

            showToast("Role updated successfully", "success");
        } catch {
            showToast("Something went wrong", "error");
        } finally {
            setSavingUserId(null);
        }
    };

    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const emailMatch = user.email?.toLowerCase().includes(search.toLowerCase());
            const businessMatch = user.business_name
                ?.toLowerCase()
                .includes(search.toLowerCase());

            return emailMatch || businessMatch;
        });
    }, [users, search]);

    const adminCount = users.filter((u) => u.role === "admin").length;
    const userCount = users.filter((u) => u.role === "user").length;

    if (checkingAdmin) {
        return (
            <ProtectedRoute>
                <div className="min-h-screen bg-slate-950 text-white">
                    <Navbar />
                    <PageLoader title="Checking Admin Access" subtitle="Verifying permissions" />
                </div>
            </ProtectedRoute>
        );
    }

    if (!isAdmin) {
        return (
            <ProtectedRoute>
                <div className="min-h-screen bg-slate-950 text-white">
                    <Navbar />
                    <div className="mx-auto max-w-4xl p-6 md:p-10">
                        <EmptyState
                            icon="🔒"
                            title="Admin access only"
                            description="You do not have permission to access the admin panel."
                        />
                    </div>
                </div>
            </ProtectedRoute>
        );
    }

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
                    <PageLoader title="Loading Admin Panel" subtitle="Preparing user management" />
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
                                    Admin Panel
                                </div>
                                <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-5xl">
                                    User & Role Management
                                </h1>
                                <p className="mt-3 max-w-2xl text-sm text-slate-300 md:text-base">
                                    Manage users, roles, and control access to your ERP.
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <StatCard title="Total Users" value={users.length} subtitle="All registered accounts" />
                        <StatCard title="Admins" value={adminCount} subtitle="Accounts with full access" />
                        <StatCard title="Users" value={userCount} subtitle="Standard access accounts" />
                    </section>

                    <section className="rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-violet-950/10 backdrop-blur-xl md:rounded-[32px] md:p-6">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div>
                                <h2 className="text-xl font-bold md:text-2xl">Users</h2>
                                <p className="mt-1 text-sm text-slate-400">
                                    Search users and change their role.
                                </p>
                            </div>

                            <input
                                placeholder="Search by email or business name"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20 md:max-w-sm"
                            />
                        </div>

                        <div className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-slate-950/30">
                            <div className="overflow-x-auto">
                                <table className="min-w-[760px] w-full">
                                    <thead className="border-b border-white/10 bg-white/[0.04]">
                                    <tr className="text-left text-sm font-medium text-slate-300">
                                        <th className="px-5 py-4">Email</th>
                                        <th className="px-5 py-4">Business</th>
                                        <th className="px-5 py-4">Role</th>
                                        <th className="px-5 py-4">Joined</th>
                                        <th className="px-5 py-4">Actions</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {filteredUsers.map((user) => (
                                        <tr
                                            key={user.id}
                                            className="border-t border-white/5 text-sm transition hover:bg-white/[0.03]"
                                        >
                                            <td className="px-5 py-4 text-white">{user.email}</td>
                                            <td className="px-5 py-4 text-slate-300">
                                                {user.business_name || "My Business"}
                                            </td>
                                            <td className="px-5 py-4">
                                                    <span
                                                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                            user.role === "admin"
                                                                ? "border border-cyan-400/15 bg-cyan-500/10 text-cyan-300"
                                                                : "border border-white/10 bg-white/[0.04] text-slate-300"
                                                        }`}
                                                    >
                                                        {user.role}
                                                    </span>
                                            </td>
                                            <td className="px-5 py-4 text-slate-400">
                                                {user.created_at
                                                    ? new Date(user.created_at).toLocaleDateString()
                                                    : "—"}
                                            </td>
                                            <td className="px-5 py-4">
                                                <select
                                                    value={user.role}
                                                    disabled={savingUserId === user.id}
                                                    onChange={(e) => updateRole(user.id, e.target.value)}
                                                    className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-50"
                                                >
                                                    <option value="user">user</option>
                                                    <option value="admin">admin</option>
                                                </select>
                                            </td>
                                        </tr>
                                    ))}

                                    {filteredUsers.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="px-5 py-10">
                                                <EmptyState
                                                    icon="👥"
                                                    title="No users found"
                                                    description="Try another search query."
                                                    compact
                                                />
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </ProtectedRoute>
    );
}