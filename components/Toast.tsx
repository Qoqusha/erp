"use client";

import { useEffect, useMemo, useRef, useState } from "react";

interface ToastProps {
    message: string;
    type: "success" | "error";
    onClose: () => void;
}

export default function Toast({ message, type, onClose }: ToastProps) {
    const [visible, setVisible] = useState(false);
    const playedForMessageRef = useRef<string>("");

    const config = useMemo(() => {
        if (type === "success") {
            return {
                wrapper:
                    "border-emerald-400/25 bg-emerald-500/12 shadow-emerald-950/30",
                glow: "from-emerald-400/20 via-cyan-400/10 to-transparent",
                iconBg: "bg-emerald-400/15 text-emerald-300",
                progress: "from-emerald-400 to-cyan-400",
                title: "Success",
                icon: "✓",
            };
        }

        return {
            wrapper: "border-red-400/25 bg-red-500/12 shadow-red-950/30",
            glow: "from-red-400/20 via-rose-400/10 to-transparent",
            iconBg: "bg-red-400/15 text-red-300",
            progress: "from-red-400 to-rose-400",
            title: "Error",
            icon: "!",
        };
    }, [type]);

    useEffect(() => {
        if (!message) {
            setVisible(false);
            return;
        }

        setVisible(true);

        if (playedForMessageRef.current !== `${type}:${message}`) {
            playedForMessageRef.current = `${type}:${message}`;
            playToastSound(type);
        }

        const autoCloseTimer = window.setTimeout(() => {
            setVisible(false);
            window.setTimeout(() => {
                onClose();
            }, 220);
        }, 3200);

        return () => {
            window.clearTimeout(autoCloseTimer);
        };
    }, [message, type, onClose]);

    if (!message) return null;

    return (
        <div className="pointer-events-none fixed right-4 top-4 z-[9999] sm:right-5 sm:top-5">
            <div
                className={`pointer-events-auto relative w-[min(92vw,360px)] overflow-hidden rounded-2xl border backdrop-blur-xl transition-all duration-200 ${
                    visible
                        ? "translate-y-0 scale-100 opacity-100"
                        : "-translate-y-2 scale-95 opacity-0"
                } ${config.wrapper} shadow-2xl`}
            >
                <div
                    className={`pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-r ${config.glow}`}
                />

                <div className="relative flex items-start gap-3 p-4">
                    <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${config.iconBg}`}
                    >
                        {config.icon}
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-white">{config.title}</div>
                        <div className="mt-1 text-sm leading-5 text-slate-200">{message}</div>
                    </div>

                    <button
                        onClick={() => {
                            setVisible(false);
                            window.setTimeout(() => onClose(), 180);
                        }}
                        className="rounded-lg px-2 py-1 text-lg leading-none text-slate-400 transition hover:bg-white/5 hover:text-white"
                        aria-label="Close notification"
                    >
                        ×
                    </button>
                </div>

                <div className="h-1 w-full bg-white/5">
                    <div
                        key={`${type}:${message}`}
                        className={`h-full bg-gradient-to-r ${config.progress} animate-[toastProgress_3.2s_linear_forwards]`}
                    />
                </div>
            </div>

            <style jsx global>{`
        @keyframes toastProgress {
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }
      `}</style>
        </div>
    );
}

function playToastSound(type: "success" | "error") {
    try {
        const AudioContextClass =
            window.AudioContext ||
            (window as typeof window & {
                webkitAudioContext?: typeof AudioContext;
            }).webkitAudioContext;

        if (!AudioContextClass) return;

        const audioContext = new AudioContextClass();
        const now = audioContext.currentTime;

        const master = audioContext.createGain();
        master.gain.setValueAtTime(0.03, now);
        master.connect(audioContext.destination);

        const playTone = (
            frequency: number,
            start: number,
            duration: number,
            gainValue: number
        ) => {
            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type = "sine";
            oscillator.frequency.setValueAtTime(frequency, start);

            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(gainValue, start + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

            oscillator.connect(gain);
            gain.connect(master);

            oscillator.start(start);
            oscillator.stop(start + duration);
        };

        if (type === "success") {
            playTone(740, now, 0.16, 0.5);
            playTone(1046, now + 0.12, 0.22, 0.45);
        } else {
            playTone(320, now, 0.18, 0.45);
            playTone(220, now + 0.14, 0.28, 0.4);
        }

        window.setTimeout(() => {
            void audioContext.close().catch(() => {});
        }, 700);
    } catch {
        // ignore audio failures
    }
}