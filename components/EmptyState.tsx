"use client";

interface EmptyStateProps {
    icon?: string;
    title: string;
    description?: string;
    compact?: boolean;
}

export default function EmptyState({
                                       icon = "✦",
                                       title,
                                       description,
                                       compact = false,
                                   }: EmptyStateProps) {
    return (
        <div
            className={`flex flex-col items-center justify-center rounded-[28px] border border-dashed border-white/10 bg-white/[0.03] text-center ${
                compact ? "px-5 py-8" : "px-6 py-12"
            }`}
        >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-2xl text-cyan-300 shadow-inner shadow-cyan-950/20">
                {icon}
            </div>

            <h3 className="mt-4 text-base font-semibold text-white">{title}</h3>

            {description && (
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
                    {description}
                </p>
            )}
        </div>
    );
}