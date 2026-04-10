"use client";

interface PageLoaderProps {
    title?: string;
    subtitle?: string;
}

export default function PageLoader({
                                       title = "Loading",
                                       subtitle = "Please wait a moment",
                                   }: PageLoaderProps) {
    return (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-slate-950/70 backdrop-blur-md animate-[fadeIn_.2s_ease-out]">
            <div className="flex flex-col items-center gap-4 rounded-[28px] border border-white/10 bg-white/5 px-8 py-7 shadow-2xl shadow-cyan-950/20 backdrop-blur-xl">
                <div className="relative flex h-20 w-20 items-center justify-center">
                    <div className="absolute inset-0 rounded-full border border-cyan-400/20" />
                    <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-cyan-400 border-r-cyan-300 animate-spin" />
                    <div className="absolute inset-2 rounded-full border border-violet-400/20" />
                    <div className="absolute inset-[10px] rounded-full bg-cyan-400/10 blur-md" />
                    <div className="h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_18px_rgba(103,232,249,0.9)]" />
                </div>

                <div className="text-center">
                    <div className="text-base font-semibold text-white">{title}</div>
                    <div className="mt-1 text-sm text-slate-400">{subtitle}</div>
                </div>
            </div>

            <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
      `}</style>
        </div>
    );
}