"use client";

import Toast from "@/components/Toast";
import PageLoader from "@/components/PageLoader";
import ConfirmModal from "@/components/ConfirmModal";
import EmptyState from "@/components/EmptyState";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import { useEffect, useMemo, useState } from "react";

interface Product {
    id: string;
    name: string;
    price: number;
    stock: number;
    type: string;
}

interface Order {
    id: string;
    product_id: string;
    product_name: string;
    quantity: number;
    total: number;
    created_at: string;
    status: "pending" | "completed" | "canceled";
}

interface SettingsData {
    business_name: string;
    currency: string;
    low_stock_threshold: number;
}

function StatCard({
                      title,
                      value,
                      subtitle,
                      accent,
                  }: {
    title: string;
    value: string | number;
    subtitle: string;
    accent: string;
}) {
    return (
        <div className="rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/[0.07]">
            <div className={`mb-4 h-1.5 w-16 rounded-full ${accent}`} />
            <div className="text-sm text-slate-400">{title}</div>
            <div className="mt-2 text-3xl font-bold tracking-tight text-white">{value}</div>
            <div className="mt-2 text-xs text-slate-500">{subtitle}</div>
        </div>
    );
}

function OrdersSkeleton() {
    return (
        <div className="mx-auto max-w-7xl space-y-8 p-6 md:p-10">
            <div className="space-y-3">
                <div className="h-10 w-72 animate-pulse rounded-2xl bg-white/10" />
                <div className="h-5 w-96 max-w-full animate-pulse rounded-xl bg-white/5" />
                <div className="h-8 w-48 animate-pulse rounded-full bg-cyan-500/10" />
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div
                        key={i}
                        className="rounded-[28px] border border-white/10 bg-white/5 p-5"
                    >
                        <div className="h-2 w-16 animate-pulse rounded-full bg-white/10" />
                        <div className="mt-4 h-4 w-24 animate-pulse rounded bg-white/5" />
                        <div className="mt-3 h-8 w-20 animate-pulse rounded bg-white/10" />
                    </div>
                ))}
            </div>

            <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
                <div className="rounded-[32px] border border-white/10 bg-white/5 p-5">
                    <div className="h-6 w-36 animate-pulse rounded bg-white/10" />
                    <div className="mt-2 h-4 w-56 animate-pulse rounded bg-white/5" />
                    <div className="mt-5 space-y-3">
                        <div className="h-12 animate-pulse rounded-2xl bg-white/5" />
                        <div className="h-12 animate-pulse rounded-2xl bg-white/5" />
                        <div className="h-12 animate-pulse rounded-2xl bg-cyan-500/10" />
                    </div>
                </div>

                <div className="rounded-[32px] border border-white/10 bg-white/5 p-5">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                            <div className="h-6 w-32 animate-pulse rounded bg-white/10" />
                            <div className="mt-2 h-4 w-52 animate-pulse rounded bg-white/5" />
                        </div>
                        <div className="flex flex-col gap-3 md:flex-row">
                            <div className="h-12 w-60 animate-pulse rounded-2xl bg-white/5" />
                            <div className="h-12 w-40 animate-pulse rounded-2xl bg-white/5" />
                        </div>
                    </div>

                    <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
                        <div className="h-14 animate-pulse bg-white/10" />
                        <div className="space-y-2 p-4">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="h-16 animate-pulse rounded-2xl bg-white/5" />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function OrdersPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [settings, setSettings] = useState<SettingsData | null>(null);

    const [selectedProduct, setSelectedProduct] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
    const [editQuantity, setEditQuantity] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [toastMessage, setToastMessage] = useState("");
    const [toastType, setToastType] = useState<"success" | "error">("success");

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [orderToDelete, setOrderToDelete] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    const showToast = (message: string, type: "success" | "error") => {
        setToastMessage(message);
        setToastType(type);
        setTimeout(() => setToastMessage(""), 3000);
    };

    const fetchProducts = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;

            const res = await fetch("/api/products", {
                method: "GET",
                headers: { Authorization: `Bearer ${token}` },
                cache: "no-store",
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to fetch products", "error");
                return;
            }

            setProducts(data);
        } catch {
            showToast("Failed to fetch products", "error");
        }
    };

    const fetchOrders = async () => {
        try {
            setLoading(true);

            const token = localStorage.getItem("token");
            if (!token) {
                setLoading(false);
                return;
            }

            const res = await fetch("/api/orders", {
                method: "GET",
                headers: { Authorization: `Bearer ${token}` },
                cache: "no-store",
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to fetch orders", "error");
                return;
            }

            setOrders(data);
        } catch {
            showToast("Failed to fetch orders", "error");
        } finally {
            setLoading(false);
        }
    };

    const fetchSettings = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;

            const res = await fetch("/api/settings", {
                method: "GET",
                headers: { Authorization: `Bearer ${token}` },
                cache: "no-store",
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to fetch settings", "error");
                return;
            }

            setSettings(data);
        } catch {
            showToast("Failed to fetch settings", "error");
        }
    };

    useEffect(() => {
        fetchProducts();
        fetchOrders();
        fetchSettings();
    }, []);

    const addOrder = async () => {
        if (!selectedProduct || quantity < 1) {
            showToast("Select product and quantity", "error");
            return;
        }

        try {
            setSubmitting(true);

            const token = localStorage.getItem("token");

            const res = await fetch("/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    product_id: selectedProduct,
                    quantity,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Error creating order", "error");
                return;
            }

            setSelectedProduct("");
            setQuantity(1);
            showToast("Order placed successfully", "success");
            fetchProducts();
            fetchOrders();
        } catch {
            showToast("Something went wrong", "error");
        } finally {
            setSubmitting(false);
        }
    };

    const startEditOrder = (order: Order) => {
        setEditingOrderId(order.id);
        setEditQuantity(String(order.quantity));
    };

    const cancelEditOrder = () => {
        setEditingOrderId(null);
        setEditQuantity("");
    };

    const saveOrderEdit = async () => {
        if (!editingOrderId || !editQuantity || Number(editQuantity) < 1) {
            showToast("Valid quantity is required", "error");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const res = await fetch("/api/orders", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    id: editingOrderId,
                    quantity: Number(editQuantity),
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Error updating order", "error");
                return;
            }

            cancelEditOrder();
            showToast("Order updated successfully", "success");
            fetchProducts();
            fetchOrders();
        } catch {
            showToast("Something went wrong", "error");
        }
    };

    const updateOrderStatus = async (
        id: string,
        status: "pending" | "completed" | "canceled"
    ) => {
        try {
            const token = localStorage.getItem("token");

            const res = await fetch("/api/orders", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ id, status }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Error updating order status", "error");
                return;
            }

            showToast("Order status updated", "success");
            fetchOrders();
        } catch {
            showToast("Something went wrong", "error");
        }
    };

    const openDeleteModal = (id: string) => {
        setOrderToDelete(id);
        setDeleteModalOpen(true);
    };

    const closeDeleteModal = () => {
        if (deleting) return;
        setDeleteModalOpen(false);
        setOrderToDelete(null);
    };

    const deleteOrder = async () => {
        if (!orderToDelete) return;

        try {
            setDeleting(true);

            const token = localStorage.getItem("token");

            const res = await fetch("/api/orders", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ id: orderToDelete }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Error deleting order", "error");
                return;
            }

            showToast("Order deleted successfully", "success");
            closeDeleteModal();
            fetchProducts();
            fetchOrders();
        } catch {
            showToast("Something went wrong", "error");
        } finally {
            setDeleting(false);
        }
    };

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const matchesSearch = order.product_name
                .toLowerCase()
                .includes(searchTerm.toLowerCase());

            const matchesStatus =
                statusFilter === "all" ? true : order.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [orders, searchTerm, statusFilter]);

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

    const pendingCount = useMemo(
        () => orders.filter((o) => o.status === "pending").length,
        [orders]
    );

    const completedCount = useMemo(
        () => orders.filter((o) => o.status === "completed").length,
        [orders]
    );

    const canceledCount = useMemo(
        () => orders.filter((o) => o.status === "canceled").length,
        [orders]
    );

    const getStatusBadgeClass = (status: string) => {
        if (status === "completed") {
            return "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/20";
        }
        if (status === "canceled") {
            return "bg-red-500/15 text-red-300 ring-1 ring-red-400/20";
        }
        return "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/20";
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
                    <OrdersSkeleton />
                    <PageLoader title="Loading Orders" subtitle="Preparing your workspace" />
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

                <ConfirmModal
                    open={deleteModalOpen}
                    title="Delete order?"
                    description="This will permanently remove the selected order and restore the related product stock."
                    confirmText="Delete Order"
                    cancelText="Keep Order"
                    tone="danger"
                    loading={deleting}
                    onConfirm={deleteOrder}
                    onCancel={closeDeleteModal}
                />

                <div className="mx-auto max-w-7xl space-y-8 p-6 md:p-10">
                    <section className="relative overflow-hidden rounded-[34px] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-cyan-950/10 backdrop-blur-xl md:p-8">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.14),transparent_28%)]" />
                        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <div>
                                <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-300">
                                    Order Management
                                </div>
                                <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-5xl">
                                    🛒 {settings?.business_name ? `${settings.business_name} Orders` : "Orders"}
                                </h1>
                                <p className="mt-3 max-w-2xl text-sm text-slate-300 md:text-base">
                                    Create, update, and manage order flow from one polished workspace.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <div className="rounded-full border border-cyan-400/15 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-300">
                                    Currency: {settings?.currency || "USD"}
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="Revenue"
                            value={`${currencySymbol}${totalRevenue}`}
                            subtitle="Total value across orders"
                            accent="bg-gradient-to-r from-cyan-400 to-blue-500"
                        />
                        <StatCard
                            title="Pending"
                            value={pendingCount}
                            subtitle="Orders in progress"
                            accent="bg-gradient-to-r from-amber-400 to-orange-500"
                        />
                        <StatCard
                            title="Completed"
                            value={completedCount}
                            subtitle="Successfully finished"
                            accent="bg-gradient-to-r from-emerald-400 to-teal-500"
                        />
                        <StatCard
                            title="Canceled"
                            value={canceledCount}
                            subtitle="Removed or canceled"
                            accent="bg-gradient-to-r from-rose-400 to-red-500"
                        />
                    </section>

                    <section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
                        <div className="rounded-[32px] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-cyan-950/10 backdrop-blur-xl">
                            <h2 className="text-lg font-semibold text-white">Create Order</h2>
                            <p className="mt-1 text-sm text-slate-400">
                                Select a product and quantity to create a new order.
                            </p>

                            <div className="mt-5 flex flex-col gap-3">
                                <select
                                    value={selectedProduct}
                                    onChange={(e) => setSelectedProduct(e.target.value)}
                                    className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                >
                                    <option value="" className="text-black">
                                        Select Product
                                    </option>
                                    {products.map((p) => (
                                        <option key={p.id} value={p.id} className="text-black">
                                            {p.name} (Stock: {p.stock})
                                        </option>
                                    ))}
                                </select>

                                <input
                                    type="number"
                                    min={1}
                                    value={quantity}
                                    onChange={(e) => setQuantity(Number(e.target.value))}
                                    placeholder="Quantity"
                                    className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                />

                                <button
                                    onClick={addOrder}
                                    disabled={submitting}
                                    className="mt-1 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-emerald-400 hover:to-cyan-400 disabled:opacity-50"
                                >
                                    {submitting ? "Creating..." : "Create Order"}
                                </button>
                            </div>

                            <div className="mt-5 rounded-2xl border border-white/10 bg-slate-900/50 p-4">
                                <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                                    Quick note
                                </div>
                                <div className="mt-2 text-sm text-slate-300">
                                    Deleting an order automatically restores stock for the related product.
                                </div>
                            </div>
                        </div>

                        <div className="rounded-[32px] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-violet-950/10 backdrop-blur-xl">
                            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold text-white">Orders List</h2>
                                    <p className="mt-1 text-sm text-slate-400">
                                        Showing {filteredOrders.length} of {orders.length} orders
                                    </p>
                                </div>

                                <div className="flex flex-col gap-3 sm:flex-row">
                                    <input
                                        placeholder="Search by product name"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                    />

                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                    >
                                        <option value="all" className="text-black">
                                            All Statuses
                                        </option>
                                        <option value="pending" className="text-black">
                                            Pending
                                        </option>
                                        <option value="completed" className="text-black">
                                            Completed
                                        </option>
                                        <option value="canceled" className="text-black">
                                            Canceled
                                        </option>
                                    </select>
                                </div>
                            </div>

                            <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
                                <div className="mobile-table-scroll">
                                    <table className="min-w-[860px] w-full table-fixed">
                                        <thead className="bg-white/10 text-left text-sm text-slate-300">
                                        <tr>
                                            <th className="w-[24%] px-4 py-4 font-medium">Product</th>
                                            <th className="w-[10%] px-4 py-4 font-medium">Qty</th>
                                            <th className="w-[12%] px-4 py-4 font-medium">Total</th>
                                            <th className="w-[22%] px-4 py-4 font-medium">Status</th>
                                            <th className="w-[16%] px-4 py-4 font-medium">Date</th>
                                            <th className="w-[16%] px-4 py-4 font-medium">Actions</th>
                                        </tr>
                                        </thead>

                                        <tbody>
                                        {filteredOrders.map((o) => (
                                            <tr
                                                key={o.id}
                                                className="border-t border-white/5 bg-slate-950/30 text-sm transition duration-200 hover:bg-white/5"
                                            >
                                                <td className="px-4 py-4 font-medium text-white break-words">
                                                    {o.product_name}
                                                </td>

                                                <td className="px-4 py-4 text-slate-300">
                                                    {editingOrderId === o.id ? (
                                                        <input
                                                            type="number"
                                                            min={1}
                                                            value={editQuantity}
                                                            onChange={(e) => setEditQuantity(e.target.value)}
                                                            className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-white outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                                        />
                                                    ) : (
                                                        o.quantity
                                                    )}
                                                </td>

                                                <td className="px-4 py-4 font-semibold text-cyan-300">
                                                    {currencySymbol}
                                                    {o.total}
                                                </td>

                                                <td className="px-4 py-4 align-middle">
                                                    <div className="space-y-2">
                              <span
                                  className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getStatusBadgeClass(
                                      o.status
                                  )}`}
                              >
                                {o.status}
                              </span>

                                                        <select
                                                            value={o.status}
                                                            onChange={(e) =>
                                                                updateOrderStatus(
                                                                    o.id,
                                                                    e.target.value as "pending" | "completed" | "canceled"
                                                                )
                                                            }
                                                            className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2.5 text-xs text-white outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                                        >
                                                            <option value="pending" className="text-black">
                                                                Set pending
                                                            </option>
                                                            <option value="completed" className="text-black">
                                                                Set completed
                                                            </option>
                                                            <option value="canceled" className="text-black">
                                                                Set canceled
                                                            </option>
                                                        </select>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-4 text-xs text-slate-400">
                                                    {new Date(o.created_at).toLocaleString()}
                                                </td>

                                                <td className="px-4 py-4 align-middle">
                                                    <div className="flex flex-wrap gap-2">
                                                        {editingOrderId === o.id ? (
                                                            <>
                                                                <button
                                                                    onClick={saveOrderEdit}
                                                                    className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-400"
                                                                >
                                                                    Save
                                                                </button>
                                                                <button
                                                                    onClick={cancelEditOrder}
                                                                    className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.08]"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <button
                                                                    onClick={() => startEditOrder(o)}
                                                                    className="rounded-xl bg-amber-500/80 px-3.5 py-2 text-xs font-semibold text-black transition hover:-translate-y-0.5 hover:bg-amber-400"
                                                                >
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    onClick={() => openDeleteModal(o.id)}
                                                                    className="rounded-xl bg-red-500/80 px-3.5 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:bg-red-400"
                                                                >
                                                                    Delete
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}

                                        {filteredOrders.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="px-4 py-8">
                                                    <EmptyState
                                                        icon="🛒"
                                                        title="No orders found"
                                                        description="There are no orders matching your current search or filter."
                                                        compact
                                                    />
                                                </td>
                                            </tr>
                                        )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </ProtectedRoute>
    );
}