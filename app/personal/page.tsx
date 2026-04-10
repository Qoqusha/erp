"use client";

import ConfirmModal from "@/components/ConfirmModal";
import EmptyState from "@/components/EmptyState";
import PageLoader from "@/components/PageLoader";
import Toast from "@/components/Toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import { useEffect, useMemo, useState } from "react";

interface Profile {
    id: string;
    name: string;
    monthly_salary: number;
}

interface Expense {
    id: string;
    person_id: string;
    person_name: string;
    title: string;
    amount: number;
    expense_date: string;
}

interface Note {
    id: string;
    person_id: string | null;
    person_name: string;
    title: string;
    content: string | null;
    note_date: string;
    reminder_date: string | null;
    is_done: boolean;
}

interface SettingsData {
    business_name: string;
    currency: string;
    low_stock_threshold: number;
}

type QuickAddTab = "person" | "expense" | "note";
type DeleteType = "profile" | "expense" | "note" | null;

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
        <div className="rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:bg-white/[0.07]">
            <div className={`mb-4 h-1.5 w-16 rounded-full ${accent}`} />
            <div className="text-sm text-slate-400">{title}</div>
            <div className="mt-2 text-3xl font-bold text-white">{value}</div>
            <div className="mt-2 text-xs text-slate-500">{subtitle}</div>
        </div>
    );
}

function SectionCard({
                         title,
                         subtitle,
                         children,
                         tone = "default",
                     }: {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    tone?: "default" | "cyan" | "emerald" | "violet";
}) {
    const toneShadow =
        tone === "cyan"
            ? "shadow-cyan-950/10"
            : tone === "emerald"
                ? "shadow-emerald-950/10"
                : tone === "violet"
                    ? "shadow-violet-950/10"
                    : "shadow-slate-950/10";

    return (
        <div
            className={`rounded-[32px] border border-white/10 bg-white/5 p-5 shadow-2xl ${toneShadow} backdrop-blur-xl`}
        >
            <div className="mb-4">
                <h2 className="text-lg font-semibold text-white">{title}</h2>
                {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
            </div>
            {children}
        </div>
    );
}

export default function PersonalPage() {
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [notes, setNotes] = useState<Note[]>([]);
    const [settings, setSettings] = useState<SettingsData | null>(null);
    const [loading, setLoading] = useState(true);

    const [activeTab, setActiveTab] = useState<QuickAddTab>("person");

    const [personName, setPersonName] = useState("");
    const [personSalary, setPersonSalary] = useState("");

    const [expensePersonId, setExpensePersonId] = useState("");
    const [expenseTitle, setExpenseTitle] = useState("");
    const [expenseAmount, setExpenseAmount] = useState("");
    const [expenseDate, setExpenseDate] = useState("");

    const [notePersonId, setNotePersonId] = useState("");
    const [noteTitle, setNoteTitle] = useState("");
    const [noteContent, setNoteContent] = useState("");
    const [noteDate, setNoteDate] = useState("");
    const [reminderDate, setReminderDate] = useState("");

    const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
    const [editProfileName, setEditProfileName] = useState("");
    const [editProfileSalary, setEditProfileSalary] = useState("");

    const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
    const [editExpensePersonId, setEditExpensePersonId] = useState("");
    const [editExpenseTitle, setEditExpenseTitle] = useState("");
    const [editExpenseAmount, setEditExpenseAmount] = useState("");
    const [editExpenseDate, setEditExpenseDate] = useState("");

    const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
    const [editNotePersonId, setEditNotePersonId] = useState("");
    const [editNoteTitle, setEditNoteTitle] = useState("");
    const [editNoteContent, setEditNoteContent] = useState("");
    const [editNoteDate, setEditNoteDate] = useState("");
    const [editReminderDate, setEditReminderDate] = useState("");
    const [editNoteDone, setEditNoteDone] = useState(false);

    const [expenseSearchTerm, setExpenseSearchTerm] = useState("");
    const [expensePersonFilter, setExpensePersonFilter] = useState("all");
    const [expenseDateFilter, setExpenseDateFilter] = useState("");

    const [noteSearchTerm, setNoteSearchTerm] = useState("");
    const [notePersonFilter, setNotePersonFilter] = useState("all");
    const [noteStatusFilter, setNoteStatusFilter] = useState("all");

    const [toastMessage, setToastMessage] = useState("");
    const [toastType, setToastType] = useState<"success" | "error">("success");

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteType, setDeleteType] = useState<DeleteType>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    const showToast = (message: string, type: "success" | "error") => {
        setToastMessage(message);
        setToastType(type);

        setTimeout(() => {
            setToastMessage("");
        }, 3000);
    };

    const fetchPersonalData = async () => {
        try {
            setLoading(true);

            const token = localStorage.getItem("token");

            if (!token) {
                showToast("Not logged in", "error");
                setLoading(false);
                return;
            }

            const res = await fetch("/api/personal", {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to load personal data", "error");
                return;
            }

            setProfiles(data.profiles || []);
            setExpenses(data.expenses || []);
            setNotes(data.notes || []);
        } catch {
            showToast("Failed to load personal data", "error");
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
        fetchPersonalData();
        fetchSettings();
    }, []);

    const addProfile = async () => {
        if (!personName) {
            showToast("Person name is required", "error");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const res = await fetch("/api/personal", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    type: "profile",
                    name: personName,
                    monthly_salary: Number(personSalary || 0),
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to add person", "error");
                return;
            }

            setPersonName("");
            setPersonSalary("");
            showToast("Person added successfully", "success");
            fetchPersonalData();
        } catch {
            showToast("Something went wrong", "error");
        }
    };

    const addExpense = async () => {
        if (!expensePersonId || !expenseTitle || !expenseAmount) {
            showToast("Expense person, title, and amount are required", "error");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const res = await fetch("/api/personal", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    type: "expense",
                    person_id: expensePersonId,
                    title: expenseTitle,
                    amount: Number(expenseAmount),
                    expense_date: expenseDate || null,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to add expense", "error");
                return;
            }

            setExpensePersonId("");
            setExpenseTitle("");
            setExpenseAmount("");
            setExpenseDate("");
            showToast("Expense added successfully", "success");
            fetchPersonalData();
        } catch {
            showToast("Something went wrong", "error");
        }
    };

    const addNote = async () => {
        if (!noteTitle) {
            showToast("Note title is required", "error");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const res = await fetch("/api/personal", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    type: "note",
                    person_id: notePersonId || null,
                    title: noteTitle,
                    content: noteContent || null,
                    note_date: noteDate || null,
                    reminder_date: reminderDate || null,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to add note", "error");
                return;
            }

            setNotePersonId("");
            setNoteTitle("");
            setNoteContent("");
            setNoteDate("");
            setReminderDate("");
            showToast("Note added successfully", "success");
            fetchPersonalData();
        } catch {
            showToast("Something went wrong", "error");
        }
    };

    const startEditProfile = (profile: Profile) => {
        setEditingProfileId(profile.id);
        setEditProfileName(profile.name);
        setEditProfileSalary(String(profile.monthly_salary));
    };

    const cancelEditProfile = () => {
        setEditingProfileId(null);
        setEditProfileName("");
        setEditProfileSalary("");
    };

    const saveProfileEdit = async () => {
        if (!editingProfileId || !editProfileName) {
            showToast("Profile name is required", "error");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const res = await fetch("/api/personal", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    type: "profile",
                    id: editingProfileId,
                    name: editProfileName,
                    monthly_salary: Number(editProfileSalary || 0),
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to update person", "error");
                return;
            }

            cancelEditProfile();
            showToast("Person updated successfully", "success");
            fetchPersonalData();
        } catch {
            showToast("Something went wrong", "error");
        }
    };

    const startEditExpense = (expense: Expense) => {
        setEditingExpenseId(expense.id);
        setEditExpensePersonId(expense.person_id);
        setEditExpenseTitle(expense.title);
        setEditExpenseAmount(String(expense.amount));
        setEditExpenseDate(expense.expense_date);
    };

    const cancelEditExpense = () => {
        setEditingExpenseId(null);
        setEditExpensePersonId("");
        setEditExpenseTitle("");
        setEditExpenseAmount("");
        setEditExpenseDate("");
    };

    const saveExpenseEdit = async () => {
        if (!editingExpenseId || !editExpensePersonId || !editExpenseTitle || !editExpenseAmount) {
            showToast("Expense person, title, and amount are required", "error");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const res = await fetch("/api/personal", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    type: "expense",
                    id: editingExpenseId,
                    person_id: editExpensePersonId,
                    title: editExpenseTitle,
                    amount: Number(editExpenseAmount),
                    expense_date: editExpenseDate || null,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to update expense", "error");
                return;
            }

            cancelEditExpense();
            showToast("Expense updated successfully", "success");
            fetchPersonalData();
        } catch {
            showToast("Something went wrong", "error");
        }
    };

    const startEditNote = (note: Note) => {
        setEditingNoteId(note.id);
        setEditNotePersonId(note.person_id || "");
        setEditNoteTitle(note.title);
        setEditNoteContent(note.content || "");
        setEditNoteDate(note.note_date || "");
        setEditReminderDate(note.reminder_date || "");
        setEditNoteDone(note.is_done);
    };

    const cancelEditNote = () => {
        setEditingNoteId(null);
        setEditNotePersonId("");
        setEditNoteTitle("");
        setEditNoteContent("");
        setEditNoteDate("");
        setEditReminderDate("");
        setEditNoteDone(false);
    };

    const saveNoteEdit = async () => {
        if (!editingNoteId || !editNoteTitle) {
            showToast("Note title is required", "error");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const res = await fetch("/api/personal", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    type: "note",
                    id: editingNoteId,
                    person_id: editNotePersonId || null,
                    title: editNoteTitle,
                    content: editNoteContent || null,
                    note_date: editNoteDate || null,
                    reminder_date: editReminderDate || null,
                    is_done: editNoteDone,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to update note", "error");
                return;
            }

            cancelEditNote();
            showToast("Note updated successfully", "success");
            fetchPersonalData();
        } catch {
            showToast("Something went wrong", "error");
        }
    };

    const toggleNoteDone = async (note: Note) => {
        try {
            const token = localStorage.getItem("token");

            const res = await fetch("/api/personal", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    type: "note",
                    id: note.id,
                    person_id: note.person_id || null,
                    title: note.title,
                    content: note.content || null,
                    note_date: note.note_date || null,
                    reminder_date: note.reminder_date || null,
                    is_done: !note.is_done,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to update note status", "error");
                return;
            }

            showToast("Note status updated", "success");
            fetchPersonalData();
        } catch {
            showToast("Something went wrong", "error");
        }
    };

    const openDeleteModal = (type: DeleteType, id: string) => {
        setDeleteType(type);
        setDeleteId(id);
        setDeleteModalOpen(true);
    };

    const closeDeleteModal = () => {
        if (deleting) return;
        setDeleteModalOpen(false);
        setDeleteType(null);
        setDeleteId(null);
    };

    const handleDelete = async () => {
        if (!deleteType || !deleteId) return;

        try {
            setDeleting(true);

            const token = localStorage.getItem("token");

            const res = await fetch("/api/personal", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    type: deleteType,
                    id: deleteId,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to delete item", "error");
                return;
            }

            const successText =
                deleteType === "profile"
                    ? "Person deleted successfully"
                    : deleteType === "expense"
                        ? "Expense deleted successfully"
                        : "Note deleted successfully";

            showToast(successText, "success");
            closeDeleteModal();
            fetchPersonalData();
        } catch {
            showToast("Something went wrong", "error");
        } finally {
            setDeleting(false);
        }
    };

    const filteredExpenses = useMemo(() => {
        return expenses.filter((expense) => {
            const matchesSearch = expense.title
                .toLowerCase()
                .includes(expenseSearchTerm.toLowerCase());

            const matchesPerson =
                expensePersonFilter === "all" ? true : expense.person_id === expensePersonFilter;

            const matchesDate = expenseDateFilter
                ? expense.expense_date === expenseDateFilter
                : true;

            return matchesSearch && matchesPerson && matchesDate;
        });
    }, [expenses, expenseSearchTerm, expensePersonFilter, expenseDateFilter]);

    const filteredNotes = useMemo(() => {
        return notes.filter((note) => {
            const matchesSearch = note.title
                .toLowerCase()
                .includes(noteSearchTerm.toLowerCase());

            const matchesPerson =
                notePersonFilter === "all"
                    ? true
                    : (note.person_id || "general") === notePersonFilter;

            const matchesStatus =
                noteStatusFilter === "all"
                    ? true
                    : noteStatusFilter === "done"
                        ? note.is_done
                        : !note.is_done;

            return matchesSearch && matchesPerson && matchesStatus;
        });
    }, [notes, noteSearchTerm, notePersonFilter, noteStatusFilter]);

    const currencySymbol =
        settings?.currency === "USD"
            ? "$"
            : settings?.currency === "EUR"
                ? "€"
                : settings?.currency === "GEL"
                    ? "₾"
                    : settings?.currency || "$";

    const totalExpenses = useMemo(
        () => expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0),
        [expenses]
    );
    const pendingNotes = useMemo(
        () => notes.filter((note) => !note.is_done).length,
        [notes]
    );
    const doneNotes = useMemo(
        () => notes.filter((note) => note.is_done).length,
        [notes]
    );

    const deleteModalTitle =
        deleteType === "profile"
            ? "Delete person?"
            : deleteType === "expense"
                ? "Delete expense?"
                : "Delete note?";

    const deleteModalDescription =
        deleteType === "profile"
            ? "This may also remove related expenses and notes for that person."
            : deleteType === "expense"
                ? "This will permanently remove the selected expense."
                : "This will permanently remove the selected note or reminder.";

    const tabClass = (tab: QuickAddTab) =>
        `rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === tab
                ? tab === "person"
                    ? "bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/20"
                    : tab === "expense"
                        ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/20"
                        : "bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/20"
                : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
        }`;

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
                    <PageLoader title="Loading Personal Data" subtitle="Getting your workspace ready" />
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
                    title={deleteModalTitle}
                    description={deleteModalDescription}
                    confirmText="Delete"
                    cancelText="Keep"
                    tone="danger"
                    loading={deleting}
                    onConfirm={handleDelete}
                    onCancel={closeDeleteModal}
                />

                <div className="mx-auto max-w-7xl space-y-8 p-6 md:p-10">
                    <section className="relative overflow-hidden rounded-[34px] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-violet-950/10 backdrop-blur-xl md:p-8">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.12),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.14),transparent_28%)]" />
                        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <div>
                                <div className="inline-flex rounded-full border border-violet-400/15 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300">
                                    Personal Workspace
                                </div>
                                <h1 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
                                    👤 {settings?.business_name ? `${settings.business_name} Personal` : "Personal"}
                                </h1>
                                <p className="mt-3 max-w-2xl text-sm text-slate-300 md:text-base">
                                    Manage people, expenses, reminders, and personal records in a cleaner dedicated workspace.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <div className="rounded-full border border-violet-400/15 bg-violet-500/10 px-3 py-1.5 text-xs text-violet-300">
                                    Currency: {settings?.currency || "USD"}
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="People"
                            value={profiles.length}
                            subtitle="Tracked profiles"
                            accent="bg-gradient-to-r from-cyan-400 to-blue-500"
                        />
                        <StatCard
                            title="Expenses"
                            value={`${currencySymbol}${totalExpenses}`}
                            subtitle="Total recorded spend"
                            accent="bg-gradient-to-r from-emerald-400 to-teal-500"
                        />
                        <StatCard
                            title="Pending Notes"
                            value={pendingNotes}
                            subtitle="Need attention"
                            accent="bg-gradient-to-r from-amber-400 to-orange-500"
                        />
                        <StatCard
                            title="Done Notes"
                            value={doneNotes}
                            subtitle="Completed reminders"
                            accent="bg-gradient-to-r from-violet-400 to-fuchsia-500"
                        />
                    </section>

                    <SectionCard
                        title="Quick Add"
                        subtitle="Use one focused form at a time instead of juggling everything at once."
                        tone="violet"
                    >
                        <div className="mb-5 flex flex-wrap gap-2">
                            <button onClick={() => setActiveTab("person")} className={tabClass("person")}>
                                Add Person
                            </button>
                            <button onClick={() => setActiveTab("expense")} className={tabClass("expense")}>
                                Add Expense
                            </button>
                            <button onClick={() => setActiveTab("note")} className={tabClass("note")}>
                                Add Note
                            </button>
                        </div>

                        {activeTab === "person" && (
                            <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                                <input
                                    placeholder="Name"
                                    value={personName}
                                    onChange={(e) => setPersonName(e.target.value)}
                                    className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                />
                                <input
                                    placeholder="Monthly Salary"
                                    type="number"
                                    value={personSalary}
                                    onChange={(e) => setPersonSalary(e.target.value)}
                                    className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                />
                                <button
                                    onClick={addProfile}
                                    className="rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-400 hover:to-blue-400"
                                >
                                    Add Person
                                </button>
                            </div>
                        )}

                        {activeTab === "expense" && (
                            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_auto]">
                                <select
                                    value={expensePersonId}
                                    onChange={(e) => setExpensePersonId(e.target.value)}
                                    className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
                                >
                                    <option value="" className="text-black">
                                        Select Person
                                    </option>
                                    {profiles.map((profile) => (
                                        <option key={profile.id} value={profile.id} className="text-black">
                                            {profile.name}
                                        </option>
                                    ))}
                                </select>

                                <input
                                    placeholder="Expense Title"
                                    value={expenseTitle}
                                    onChange={(e) => setExpenseTitle(e.target.value)}
                                    className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
                                />

                                <input
                                    placeholder="Amount"
                                    type="number"
                                    value={expenseAmount}
                                    onChange={(e) => setExpenseAmount(e.target.value)}
                                    className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
                                />

                                <input
                                    type="date"
                                    value={expenseDate}
                                    onChange={(e) => setExpenseDate(e.target.value)}
                                    className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
                                />

                                <button
                                    onClick={addExpense}
                                    className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-emerald-400 hover:to-teal-400"
                                >
                                    Add Expense
                                </button>
                            </div>
                        )}

                        {activeTab === "note" && (
                            <div className="grid gap-3">
                                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr]">
                                    <select
                                        value={notePersonId}
                                        onChange={(e) => setNotePersonId(e.target.value)}
                                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                    >
                                        <option value="" className="text-black">
                                            General Note
                                        </option>
                                        {profiles.map((profile) => (
                                            <option key={profile.id} value={profile.id} className="text-black">
                                                {profile.name}
                                            </option>
                                        ))}
                                    </select>

                                    <input
                                        placeholder="Note Title"
                                        value={noteTitle}
                                        onChange={(e) => setNoteTitle(e.target.value)}
                                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                    />

                                    <input
                                        type="date"
                                        value={noteDate}
                                        onChange={(e) => setNoteDate(e.target.value)}
                                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                    />

                                    <input
                                        type="date"
                                        value={reminderDate}
                                        onChange={(e) => setReminderDate(e.target.value)}
                                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                    />
                                </div>

                                <div className="grid gap-3 md:grid-cols-[1fr_auto]">
                  <textarea
                      placeholder="Content"
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      className="min-h-[120px] rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                  />
                                    <button
                                        onClick={addNote}
                                        className="rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-violet-400 hover:to-fuchsia-400 md:self-start"
                                    >
                                        Add Note
                                    </button>
                                </div>
                            </div>
                        )}
                    </SectionCard>

                    <section className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
                        <SectionCard
                            title="People"
                            subtitle="Manage your profiles and salaries."
                            tone="cyan"
                        >
                            <div className="space-y-3">
                                {profiles.length === 0 ? (
                                    <EmptyState
                                        icon="👤"
                                        title="No people yet"
                                        description="Add your first person to start tracking salary, expenses, and reminders."
                                        compact
                                    />
                                ) : (
                                    profiles.map((profile) => (
                                        <div
                                            key={profile.id}
                                            className="rounded-2xl border border-white/10 bg-slate-950/40 p-4"
                                        >
                                            {editingProfileId === profile.id ? (
                                                <div className="space-y-3">
                                                    <input
                                                        value={editProfileName}
                                                        onChange={(e) => setEditProfileName(e.target.value)}
                                                        className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                                    />
                                                    <input
                                                        type="number"
                                                        value={editProfileSalary}
                                                        onChange={(e) => setEditProfileSalary(e.target.value)}
                                                        className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                                                    />
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={saveProfileEdit}
                                                            className="rounded-xl bg-emerald-500 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-400"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            onClick={cancelEditProfile}
                                                            className="rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="font-semibold text-white">{profile.name}</div>
                                                    <div className="mt-1 text-sm text-slate-400">
                                                        Monthly Salary: {currencySymbol}
                                                        {profile.monthly_salary}
                                                    </div>
                                                    <div className="mt-3 flex gap-2">
                                                        <button
                                                            onClick={() => startEditProfile(profile)}
                                                            className="rounded-xl bg-amber-500/90 px-3 py-2 text-xs font-semibold text-black hover:bg-amber-400"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => openDeleteModal("profile", profile.id)}
                                                            className="rounded-xl bg-red-500/90 px-3 py-2 text-xs font-semibold text-white hover:bg-red-400"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </SectionCard>

                        <div className="grid gap-6">
                            <SectionCard
                                title="Expenses"
                                subtitle="Track spending with filters and quick edits."
                                tone="emerald"
                            >
                                <div className="mb-4 grid gap-3 md:grid-cols-3">
                                    <input
                                        placeholder="Search expense title"
                                        value={expenseSearchTerm}
                                        onChange={(e) => setExpenseSearchTerm(e.target.value)}
                                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
                                    />

                                    <select
                                        value={expensePersonFilter}
                                        onChange={(e) => setExpensePersonFilter(e.target.value)}
                                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
                                    >
                                        <option value="all" className="text-black">
                                            All People
                                        </option>
                                        {profiles.map((profile) => (
                                            <option key={profile.id} value={profile.id} className="text-black">
                                                {profile.name}
                                            </option>
                                        ))}
                                    </select>

                                    <input
                                        type="date"
                                        value={expenseDateFilter}
                                        onChange={(e) => setExpenseDateFilter(e.target.value)}
                                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
                                    />
                                </div>

                                <div className="mb-4 text-sm text-slate-400">
                                    Showing {filteredExpenses.length} of {expenses.length} expenses
                                </div>

                                <div className="max-h-[420px] space-y-3 overflow-auto pr-1">
                                    {filteredExpenses.length === 0 ? (
                                        <EmptyState
                                            icon="💸"
                                            title="No expenses found"
                                            description="No expense entries match your current search or filters."
                                            compact
                                        />
                                    ) : (
                                        filteredExpenses.map((expense) => (
                                            <div
                                                key={expense.id}
                                                className="rounded-2xl border border-white/10 bg-slate-950/40 p-4"
                                            >
                                                {editingExpenseId === expense.id ? (
                                                    <div className="grid gap-3 md:grid-cols-2">
                                                        <select
                                                            value={editExpensePersonId}
                                                            onChange={(e) => setEditExpensePersonId(e.target.value)}
                                                            className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
                                                        >
                                                            <option value="" className="text-black">
                                                                Select Person
                                                            </option>
                                                            {profiles.map((profile) => (
                                                                <option key={profile.id} value={profile.id} className="text-black">
                                                                    {profile.name}
                                                                </option>
                                                            ))}
                                                        </select>

                                                        <input
                                                            value={editExpenseTitle}
                                                            onChange={(e) => setEditExpenseTitle(e.target.value)}
                                                            className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
                                                        />

                                                        <input
                                                            type="number"
                                                            value={editExpenseAmount}
                                                            onChange={(e) => setEditExpenseAmount(e.target.value)}
                                                            className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
                                                        />

                                                        <input
                                                            type="date"
                                                            value={editExpenseDate}
                                                            onChange={(e) => setEditExpenseDate(e.target.value)}
                                                            className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20"
                                                        />

                                                        <div className="md:col-span-2 flex gap-2">
                                                            <button
                                                                onClick={saveExpenseEdit}
                                                                className="rounded-xl bg-emerald-500 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-400"
                                                            >
                                                                Save
                                                            </button>
                                                            <button
                                                                onClick={cancelEditExpense}
                                                                className="rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15"
                                                            >
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                                                        <div>
                                                            <div className="font-semibold text-white">{expense.title}</div>
                                                            <div className="mt-1 text-sm text-slate-400">
                                                                Person: {expense.person_name}
                                                            </div>
                                                            <div className="mt-1 text-sm text-emerald-300">
                                                                Amount: {currencySymbol}
                                                                {expense.amount}
                                                            </div>
                                                            <div className="mt-1 text-xs text-slate-500">
                                                                Date: {expense.expense_date}
                                                            </div>
                                                        </div>

                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => startEditExpense(expense)}
                                                                className="rounded-xl bg-amber-500/90 px-3 py-2 text-xs font-semibold text-black hover:bg-amber-400"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() => openDeleteModal("expense", expense.id)}
                                                                className="rounded-xl bg-red-500/90 px-3 py-2 text-xs font-semibold text-white hover:bg-red-400"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </SectionCard>

                            <SectionCard
                                title="Notes & Reminders"
                                subtitle="Track tasks, reminders, and general notes with much cleaner spacing."
                                tone="violet"
                            >
                                <div className="mb-4 grid gap-3 md:grid-cols-3">
                                    <input
                                        placeholder="Search note title"
                                        value={noteSearchTerm}
                                        onChange={(e) => setNoteSearchTerm(e.target.value)}
                                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                    />

                                    <select
                                        value={notePersonFilter}
                                        onChange={(e) => setNotePersonFilter(e.target.value)}
                                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                    >
                                        <option value="all" className="text-black">
                                            All People
                                        </option>
                                        <option value="general" className="text-black">
                                            General Notes
                                        </option>
                                        {profiles.map((profile) => (
                                            <option key={profile.id} value={profile.id} className="text-black">
                                                {profile.name}
                                            </option>
                                        ))}
                                    </select>

                                    <select
                                        value={noteStatusFilter}
                                        onChange={(e) => setNoteStatusFilter(e.target.value)}
                                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                    >
                                        <option value="all" className="text-black">
                                            All Statuses
                                        </option>
                                        <option value="pending" className="text-black">
                                            Pending
                                        </option>
                                        <option value="done" className="text-black">
                                            Done
                                        </option>
                                    </select>
                                </div>

                                <div className="mb-4 text-sm text-slate-400">
                                    Showing {filteredNotes.length} of {notes.length} notes
                                </div>

                                <div className="max-h-[520px] space-y-3 overflow-auto pr-1">
                                    {filteredNotes.length === 0 ? (
                                        <EmptyState
                                            icon="📝"
                                            title="No notes found"
                                            description="No notes or reminders match your current search or status filter."
                                            compact
                                        />
                                    ) : (
                                        filteredNotes.map((note) => (
                                            <div
                                                key={note.id}
                                                className="rounded-2xl border border-white/10 bg-slate-950/40 p-4"
                                            >
                                                {editingNoteId === note.id ? (
                                                    <div className="grid gap-3">
                                                        <div className="grid gap-3 md:grid-cols-2">
                                                            <select
                                                                value={editNotePersonId}
                                                                onChange={(e) => setEditNotePersonId(e.target.value)}
                                                                className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                                            >
                                                                <option value="" className="text-black">
                                                                    General Note
                                                                </option>
                                                                {profiles.map((profile) => (
                                                                    <option key={profile.id} value={profile.id} className="text-black">
                                                                        {profile.name}
                                                                    </option>
                                                                ))}
                                                            </select>

                                                            <input
                                                                value={editNoteTitle}
                                                                onChange={(e) => setEditNoteTitle(e.target.value)}
                                                                className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                                            />
                                                        </div>

                                                        <textarea
                                                            value={editNoteContent}
                                                            onChange={(e) => setEditNoteContent(e.target.value)}
                                                            className="min-h-[110px] w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                                        />

                                                        <div className="grid gap-3 md:grid-cols-2">
                                                            <input
                                                                type="date"
                                                                value={editNoteDate}
                                                                onChange={(e) => setEditNoteDate(e.target.value)}
                                                                className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                                            />

                                                            <input
                                                                type="date"
                                                                value={editReminderDate}
                                                                onChange={(e) => setEditReminderDate(e.target.value)}
                                                                className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20"
                                                            />
                                                        </div>

                                                        <label className="flex items-center gap-2 text-sm text-slate-300">
                                                            <input
                                                                type="checkbox"
                                                                checked={editNoteDone}
                                                                onChange={(e) => setEditNoteDone(e.target.checked)}
                                                            />
                                                            Done
                                                        </label>

                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={saveNoteEdit}
                                                                className="rounded-xl bg-emerald-500 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-400"
                                                            >
                                                                Save
                                                            </button>
                                                            <button
                                                                onClick={cancelEditNote}
                                                                className="rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15"
                                                            >
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col gap-4">
                                                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                                                            <div>
                                                                <div className="font-semibold text-white">{note.title}</div>
                                                                <div className="mt-1 text-sm text-slate-400">
                                                                    Person: {note.person_name}
                                                                </div>
                                                            </div>

                                                            <div
                                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                                    note.is_done
                                                                        ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/20"
                                                                        : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/20"
                                                                }`}
                                                            >
                                                                {note.is_done ? "Done" : "Pending"}
                                                            </div>
                                                        </div>

                                                        {note.content && (
                                                            <div className="rounded-2xl border border-white/10 bg-slate-900/50 px-4 py-3 text-sm text-slate-300">
                                                                {note.content}
                                                            </div>
                                                        )}

                                                        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                                Note Date: {note.note_date}
                              </span>
                                                            {note.reminder_date && (
                                                                <span className="rounded-full border border-violet-400/15 bg-violet-500/10 px-3 py-1.5 text-violet-300">
                                  Reminder: {note.reminder_date}
                                </span>
                                                            )}
                                                        </div>

                                                        <div className="flex flex-wrap gap-2">
                                                            <button
                                                                onClick={() => toggleNoteDone(note)}
                                                                className="rounded-xl bg-cyan-500/90 px-3 py-2 text-xs font-semibold text-white hover:bg-cyan-400"
                                                            >
                                                                {note.is_done ? "Mark Pending" : "Mark Done"}
                                                            </button>
                                                            <button
                                                                onClick={() => startEditNote(note)}
                                                                className="rounded-xl bg-amber-500/90 px-3 py-2 text-xs font-semibold text-black hover:bg-amber-400"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() => openDeleteModal("note", note.id)}
                                                                className="rounded-xl bg-red-500/90 px-3 py-2 text-xs font-semibold text-white hover:bg-red-400"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </SectionCard>
                        </div>
                    </section>
                </div>
            </div>
        </ProtectedRoute>
    );
}