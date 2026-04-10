"use client";

import ConfirmModal from "@/components/ConfirmModal";
import EmptyState from "@/components/EmptyState";
import PageLoader from "@/components/PageLoader";
import Toast from "@/components/Toast";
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

function InventorySkeleton() {
    return (
        <div className="mx-auto max-w-7xl space-y-8 p-6 md:p-10">
            <div className="space-y-3">
                <div className="h-10 w-72 animate-pulse rounded-2xl bg-white/10" />
                <div className="h-5 w-96 max-w-full animate-pulse rounded-xl bg-white/5" />
                <div className="h-8 w-56 animate-pulse rounded-full bg-cyan-500/10" />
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
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="h-12 animate-pulse rounded-2xl bg-white/5" />
                        ))}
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

export default function InventoryPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [settings, setSettings] = useState<SettingsData | null>(null);

    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [stock, setStock] = useState("");
    const [type, setType] = useState("physical");
    const [loading, setLoading] = useState(true);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState("");
    const [editPrice, setEditPrice] = useState("");
    const [editStock, setEditStock] = useState("");
    const [editType, setEditType] = useState("physical");

    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");

    const [toastMessage, setToastMessage] = useState("");
    const [toastType, setToastType] = useState<"success" | "error">("success");

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [productToDelete, setProductToDelete] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    const showToast = (message: string, type: "success" | "error") => {
        setToastMessage(message);
        setToastType(type);

        setTimeout(() => {
            setToastMessage("");
        }, 3000);
    };

    const fetchProducts = async () => {
        try {
            setLoading(true);

            const token = localStorage.getItem("token");
            if (!token) {
                setLoading(false);
                return;
            }

            const res = await fetch("/api/products", {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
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
                headers: {
                    Authorization: `Bearer ${token}`,
                },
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
        fetchSettings();
    }, []);

    const addProduct = async () => {
        if (!name || !price || !stock) {
            showToast("Fill all fields", "error");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const res = await fetch("/api/products", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name,
                    price: Number(price),
                    stock: Number(stock),
                    type,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Error adding product", "error");
                return;
            }

            setName("");
            setPrice("");
            setStock("");
            setType("physical");
            showToast("Product added successfully", "success");
            fetchProducts();
        } catch {
            showToast("Something went wrong", "error");
        }
    };

    const startEdit = (product: Product) => {
        setEditingId(product.id);
        setEditName(product.name);
        setEditPrice(String(product.price));
        setEditStock(String(product.stock));
        setEditType(product.type || "physical");
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditName("");
        setEditPrice("");
        setEditStock("");
        setEditType("physical");
    };

    const saveEdit = async () => {
        if (!editingId || !editName || !editPrice || !editStock) {
            showToast("Fill all edit fields", "error");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const res = await fetch("/api/products", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    id: editingId,
                    name: editName,
                    price: Number(editPrice),
                    stock: Number(editStock),
                    type: editType,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Error updating product", "error");
                return;
            }

            cancelEdit();
            showToast("Product updated successfully", "success");
            fetchProducts();
        } catch {
            showToast("Something went wrong", "error");
        }
    };

    const openDeleteModal = (id: string) => {
        setProductToDelete(id);
        setDeleteModalOpen(true);
    };

    const closeDeleteModal = () => {
        if (deleting) return;
        setDeleteModalOpen(false);
        setProductToDelete(null);
    };

    const deleteProduct = async () => {
        if (!productToDelete) return;

        try {
            setDeleting(true);

            const token = localStorage.getItem("token");

            const res = await fetch("/api/products", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ id: productToDelete }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Error deleting product", "error");
                return;
            }

            showToast("Product deleted successfully", "success");
            closeDeleteModal();
            fetchProducts();
        } catch {
            showToast("Something went wrong", "error");
        } finally {
            setDeleting(false);
        }
    };

    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesSearch = product.name
                .toLowerCase()
                .includes(searchTerm.toLowerCase());

            const matchesType =
                typeFilter === "all" ? true : product.type === typeFilter;

            return matchesSearch && matchesType;
        });
    }, [products, searchTerm, typeFilter]);

    const currencySymbol =
        settings?.currency === "USD"
            ? "$"
            : settings?.currency === "EUR"
                ? "€"
                : settings?.currency === "GEL"
                    ? "₾"
                    : settings?.currency || "$";

    const lowStockThreshold = settings?.low_stock_threshold ?? 5;

    const lowStockCount = useMemo(
        () => products.filter((p) => Number(p.stock) <= lowStockThreshold).length,
        [products, lowStockThreshold]
    );

    const totalStockUnits = useMemo(
        () => products.reduce((sum, p) => sum + Number(p.stock || 0), 0),
        [products]
    );

    const physicalCount = useMemo(
        () => products.filter((p) => p.type === "physical").length,
        [products]
    );

    const digitalCount = useMemo(
        () => products.filter((p) => p.type === "digital").length,
        [products]
    );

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
                    <InventorySkeleton />
                    <PageLoader title="Loading Inventory" subtitle="Preparing your products" />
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
                    title="Delete product?"
                    description="This will permanently remove the selected product from inventory."
                    confirmText="Delete Product"
                    cancelText="Keep Product"
                    tone="danger"
                    loading={deleting}
                    onConfirm={deleteProduct}
                    onCancel={closeDeleteModal}
                />

                <div className="mx-auto max-w-7xl space-y-8 p-6 md:p-10">
                    <section className="relative overflow-hidden rounded-[30px] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-cyan-950/10 backdrop-blur-xl md:rounded-[34px] md:p-8">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.14),transparent_28%)]" />
                        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <div>
                                <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-300">
                                    Inventory Management
                                </div>
                                <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-5xl">
                                    📦 {settings?.business_name ? `${settings.business_name} Inventory` : "Inventory"}
                                </h1>
                                <p className="mt-3 max-w-2xl text-sm text-slate-300 md:text-base">
                                    Manage products, stock levels, pricing, and product types in one clean workspace.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <div className="rounded-full border border-cyan-400/15 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-300">
                                    Currency: {settings?.currency || "USD"}
                                </div>
                                <div className="rounded-full border border-red-400/15 bg-red-500/10 px-3 py-1.5 text-xs text-red-300">
                                    Low stock threshold: {lowStockThreshold}
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="Products"
                            value={products.length}
                            subtitle="Total inventory items"
                            accent="bg-gradient-to-r from-cyan-400 to-blue-500"
                        />
                        <StatCard
                            title="Stock Units"
                            value={totalStockUnits}
                            subtitle="Combined stock count"
                            accent="bg-gradient-to-r from-emerald-400 to-teal-500"
                        />
                        <StatCard
                            title="Low Stock"
                            value={lowStockCount}
                            subtitle="Needs attention soon"
                            accent="bg-gradient-to-r from-rose-400 to-red-500"
                        />
                        <StatCard
                            title="Types"
                            value={`${physicalCount}/${digitalCount}`}
                            subtitle="Physical / Digital"
                            accent="bg-gradient-to-r from-violet-400 to-fuchsia-500"
                        />
                    </section>

                    <section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
                        <div className="rounded-[32px] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-cyan-950/10 backdrop-blur-xl">
                            <h2 className="text-lg font-semibold text-white">Add Product</h2>
                            <p className="mt-1 text-sm text-slate-400">
                                Create a new product and define its price, stock, and type.
                            </p>

                            <div className="mt-5 flex flex-col gap-3">
                                <input
                                    placeholder="Product Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                />

                                <input
                                    placeholder="Price"
                                    type="number"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                />

                                <input
                                    placeholder="Stock"
                                    type="number"
                                    value={stock}
                                    onChange={(e) => setStock(e.target.value)}
                                    className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                />

                                <select
                                    value={type}
                                    onChange={(e) => setType(e.target.value)}
                                    className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                >
                                    <option value="physical" className="text-black">
                                        Physical
                                    </option>
                                    <option value="digital" className="text-black">
                                        Digital
                                    </option>
                                </select>

                                <button
                                    onClick={addProduct}
                                    className="mt-1 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-400 hover:to-blue-400"
                                >
                                    Add Product
                                </button>
                            </div>

                            <div className="mt-5 rounded-2xl border border-white/10 bg-slate-900/50 p-4">
                                <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                                    Quick note
                                </div>
                                <div className="mt-2 text-sm text-slate-300">
                                    Products at or below the threshold are automatically highlighted as low stock.
                                </div>
                            </div>
                        </div>

                        <div className="rounded-[32px] border border-white/10 bg-white/5 p-5 shadow-2xl shadow-violet-950/10 backdrop-blur-xl">
                            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold text-white">Inventory List</h2>
                                    <p className="mt-1 text-sm text-slate-400">
                                        Showing {filteredProducts.length} of {products.length} products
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
                                        value={typeFilter}
                                        onChange={(e) => setTypeFilter(e.target.value)}
                                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                    >
                                        <option value="all" className="text-black">
                                            All Types
                                        </option>
                                        <option value="physical" className="text-black">
                                            Physical
                                        </option>
                                        <option value="digital" className="text-black">
                                            Digital
                                        </option>
                                    </select>
                                </div>
                            </div>

                            <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
                                <div className="mobile-table-scroll">
                                    <table className="min-w-[760px] w-full table-fixed">
                                        <thead className="bg-white/10 text-left text-sm text-slate-300">
                                        <tr>
                                            <th className="w-[30%] px-4 py-4 font-medium">Name</th>
                                            <th className="w-[12%] px-4 py-4 font-medium">Price</th>
                                            <th className="w-[14%] px-4 py-4 font-medium">Stock</th>
                                            <th className="w-[14%] px-4 py-4 font-medium">Type</th>
                                            <th className="w-[30%] px-4 py-4 font-medium">Actions</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {filteredProducts.map((p) => (
                                            <tr
                                                key={p.id}
                                                className={`border-t border-white/5 text-sm transition duration-200 hover:bg-white/5 ${
                                                    p.stock <= lowStockThreshold ? "bg-red-500/5" : "bg-slate-950/30"
                                                }`}
                                            >
                                                <td className="px-4 py-4 font-medium text-white break-words">
                                                    {editingId === p.id ? (
                                                        <input
                                                            value={editName}
                                                            onChange={(e) => setEditName(e.target.value)}
                                                            className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-white outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                                        />
                                                    ) : (
                                                        p.name
                                                    )}
                                                </td>

                                                <td className="px-4 py-4 text-cyan-300">
                                                    {editingId === p.id ? (
                                                        <input
                                                            type="number"
                                                            value={editPrice}
                                                            onChange={(e) => setEditPrice(e.target.value)}
                                                            className="w-28 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-white outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                                        />
                                                    ) : (
                                                        `${currencySymbol}${p.price}`
                                                    )}
                                                </td>

                                                <td className="px-4 py-4 text-slate-300">
                                                    {editingId === p.id ? (
                                                        <input
                                                            type="number"
                                                            value={editStock}
                                                            onChange={(e) => setEditStock(e.target.value)}
                                                            className="w-24 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-white outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                                        />
                                                    ) : (
                                                        <div className="flex items-center gap-2">
                                                            <span>{p.stock}</span>
                                                            {p.stock <= lowStockThreshold && (
                                                                <span className="rounded-full bg-red-500/15 px-2.5 py-1 text-xs font-semibold text-red-300 ring-1 ring-red-400/20">
                                    Low
                                  </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="px-4 py-4 text-slate-300">
                                                    {editingId === p.id ? (
                                                        <select
                                                            value={editType}
                                                            onChange={(e) => setEditType(e.target.value)}
                                                            className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-white outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                                        >
                                                            <option value="physical" className="text-black">
                                                                Physical
                                                            </option>
                                                            <option value="digital" className="text-black">
                                                                Digital
                                                            </option>
                                                        </select>
                                                    ) : (
                                                        <span className="capitalize">{p.type}</span>
                                                    )}
                                                </td>

                                                <td className="px-4 py-4 align-middle">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        {editingId === p.id ? (
                                                            <>
                                                                <button
                                                                    onClick={saveEdit}
                                                                    className="rounded-xl bg-emerald-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-400"
                                                                >
                                                                    Save
                                                                </button>
                                                                <button
                                                                    onClick={cancelEdit}
                                                                    className="rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <button
                                                                    onClick={() => startEdit(p)}
                                                                    className="rounded-xl bg-amber-500/80 px-3 py-2 text-xs font-semibold text-black transition hover:-translate-y-0.5 hover:bg-amber-400"
                                                                >
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    onClick={() => openDeleteModal(p.id)}
                                                                    className="rounded-xl bg-red-500/80 px-3 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:bg-red-400"
                                                                >
                                                                    Delete
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}

                                        {filteredProducts.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="px-4 py-8">
                                                    <EmptyState
                                                        icon="📦"
                                                        title="No products found"
                                                        description="Try changing your search or filter, or add your first product to get started."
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