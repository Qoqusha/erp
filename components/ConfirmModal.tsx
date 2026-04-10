"use client";

interface ConfirmModalProps {
    open: boolean;
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    tone?: "danger" | "default";
    loading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmModal({
                                         open,
                                         title,
                                         description,
                                         confirmText = "Confirm",
                                         cancelText = "Cancel",
                                         tone = "default",
                                         loading = false,
                                         onConfirm,
                                         onCancel,
                                     }: ConfirmModalProps) {
    if (!open) return null;

    const toneClasses =
        tone === "danger"
            ? {
                badge: "bg-red-500/15 text-red-300 border-red-400/20",
                button:
                    "bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400",
            }
            : {
                badge: "bg-cyan-500/15 text-cyan-300 border-cyan-400/20",
                button:
                    "bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400",
            };

    return (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
                onClick={loading ? undefined : onCancel}
            />

            <div className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/95 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl animate-[fadeIn_.2s_ease-out]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.10),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(244,63,94,0.10),transparent_30%)]" />

                <div className="relative">
                    <div
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${toneClasses.badge}`}
                    >
                        {tone === "danger" ? "Please confirm" : "Confirmation"}
                    </div>

                    <h3 className="mt-4 text-xl font-semibold text-white">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>

                    <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button
                            onClick={onCancel}
                            disabled={loading}
                            className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-50"
                        >
                            {cancelText}
                        </button>

                        <button
                            onClick={onConfirm}
                            disabled={loading}
                            className={`rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50 ${toneClasses.button}`}
                        >
                            {loading ? "Please wait..." : confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}