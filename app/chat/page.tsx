"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import PageLoader from "@/components/PageLoader";
import Toast from "@/components/Toast";
import EmptyState from "@/components/EmptyState";
import { supabase } from "@/lib/supabase";
import { useEffect, useMemo, useRef, useState } from "react";

interface ChatChannel {
    id: string;
    name: string;
    slug: string;
    is_admin_only: boolean;
    created_at: string;
}

interface ChatMessage {
    id: string;
    message: string;
    created_at: string;
    channel_id: string;
    user_id: string;
    sender_email: string;
    sender_role: string;
    sender_business_name: string;
    sender_nickname: string | null;
    sender_display_name: string;
}

interface MeData {
    id: string;
    email: string;
    role: string;
    business_name: string;
    nickname?: string | null;
    is_admin: boolean;
}

interface PresenceUser {
    user_id: string;
    display_name: string;
    role: string;
    online_at: string;
}

export default function ChatPage() {
    const [loading, setLoading] = useState(true);
    const [channels, setChannels] = useState<ChatChannel[]>([]);
    const [activeChannel, setActiveChannel] = useState("general");
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);
    const [me, setMe] = useState<MeData | null>(null);
    const [onlineUsers, setOnlineUsers] = useState<PresenceUser[]>([]);
    const [typingUsers, setTypingUsers] = useState<PresenceUser[]>([]);

    const [toastMessage, setToastMessage] = useState("");
    const [toastType, setToastType] = useState<"success" | "error">("success");

    const messagesEndRef = useRef<HTMLDivElement | null>(null);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const showToast = (text: string, type: "success" | "error") => {
        setToastMessage(text);
        setToastType(type);
        setTimeout(() => setToastMessage(""), 3000);
    };

    const fetchMe = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await fetch("/api/admin/me", {
            method: "GET",
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
        });

        const data = await res.json();

        if (res.ok) {
            setMe(data);
            return;
        }

        const profileRes = await fetch("/api/profile", {
            method: "GET",
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
        });

        const profileData = await profileRes.json();

        if (profileRes.ok) {
            setMe({
                id: profileData.id,
                email: profileData.email,
                role: profileData.role,
                business_name: profileData.business_name,
                nickname: profileData.nickname,
                is_admin: profileData.role === "admin",
            });
        }
    };

    const fetchChannels = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;

            const res = await fetch("/api/chat/channels", {
                method: "GET",
                headers: { Authorization: `Bearer ${token}` },
                cache: "no-store",
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to load channels", "error");
                return;
            }

            setChannels(data || []);

            if (data?.length && !data.find((c: ChatChannel) => c.slug === activeChannel)) {
                setActiveChannel(data[0].slug);
            }
        } catch {
            showToast("Failed to load channels", "error");
        }
    };

    const fetchMessages = async (channelSlug: string) => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;

            const res = await fetch(`/api/chat/messages?channel=${channelSlug}`, {
                method: "GET",
                headers: { Authorization: `Bearer ${token}` },
                cache: "no-store",
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to load messages", "error");
                return;
            }

            setMessages(data.messages || []);
        } catch {
            showToast("Failed to load messages", "error");
        }
    };

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            await Promise.all([fetchMe(), fetchChannels()]);
            setLoading(false);
        };

        init();
    }, []);

    useEffect(() => {
        if (!activeChannel) return;
        fetchMessages(activeChannel);
    }, [activeChannel]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, typingUsers]);

    useEffect(() => {
        const activeChannelData = channels.find((channel) => channel.slug === activeChannel);
        if (!activeChannelData || !me) return;

        const room = supabase.channel(`chat-room-${activeChannelData.id}`, {
            config: {
                presence: { key: me.id },
            },
        });

        room
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "chat_messages",
                    filter: `channel_id=eq.${activeChannelData.id}`,
                },
                async () => {
                    await fetchMessages(activeChannel);
                }
            )
            .on("presence", { event: "sync" }, () => {
                const state = room.presenceState<Record<string, PresenceUser[]>>();
                const flattened = Object.values(state).flat();
                const deduped = flattened.filter(
                    (user, index, arr) =>
                        arr.findIndex((u) => u.user_id === user.user_id) === index
                );
                setOnlineUsers(deduped);
            })
            .on("broadcast", { event: "typing" }, ({ payload }) => {
                if (!payload?.user_id || payload.user_id === me.id) return;

                const incomingUser: PresenceUser = {
                    user_id: payload.user_id,
                    display_name: payload.display_name,
                    role: payload.role,
                    online_at: payload.online_at || new Date().toISOString(),
                };

                setTypingUsers((prev) => {
                    const withoutCurrent = prev.filter((u) => u.user_id !== incomingUser.user_id);
                    return [...withoutCurrent, incomingUser];
                });

                setTimeout(() => {
                    setTypingUsers((prev) => prev.filter((u) => u.user_id !== incomingUser.user_id));
                }, 2200);
            })
            .subscribe(async (status) => {
                if (status === "SUBSCRIBED") {
                    await room.track({
                        user_id: me.id,
                        display_name: me.nickname?.trim() || me.email,
                        role: me.role,
                        online_at: new Date().toISOString(),
                    });
                }
            });

        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
            supabase.removeChannel(room);
            setOnlineUsers([]);
            setTypingUsers([]);
        };
    }, [channels, activeChannel, me]);

    const broadcastTyping = async () => {
        const activeChannelData = channels.find((channel) => channel.slug === activeChannel);
        if (!activeChannelData || !me) return;

        const roomName = `chat-room-${activeChannelData.id}`;
        const existing = supabase.getChannels().find((c) => c.topic === roomName);
        if (!existing) return;

        await existing.send({
            type: "broadcast",
            event: "typing",
            payload: {
                user_id: me.id,
                display_name: me.nickname?.trim() || me.email,
                role: me.role,
                online_at: new Date().toISOString(),
            },
        });
    };

    const handleTypingChange = (value: string) => {
        setMessage(value);

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        broadcastTyping();
        typingTimeoutRef.current = setTimeout(() => {}, 1500);
    };

    const sendMessage = async () => {
        if (!message.trim()) return;

        try {
            setSending(true);

            const token = localStorage.getItem("token");
            if (!token) return;

            const res = await fetch("/api/chat/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    channel_slug: activeChannel,
                    message,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to send message", "error");
                return;
            }

            setMessage("");
        } catch {
            showToast("Failed to send message", "error");
        } finally {
            setSending(false);
        }
    };

    const activeChannelData = useMemo(
        () => channels.find((channel) => channel.slug === activeChannel) || null,
        [channels, activeChannel]
    );

    const sidebarTypingMap = useMemo(() => {
        const map = new Map<string, boolean>();
        if (typingUsers.length > 0) {
            map.set(activeChannel, true);
        }
        return map;
    }, [typingUsers, activeChannel]);

    const filteredTypingUsers = typingUsers.filter((user) => user.user_id !== me?.id);

    if (loading) {
        return (
            <ProtectedRoute>
                <div className="min-h-screen bg-slate-950 text-white">
                    <Navbar />
                    <PageLoader title="Loading Chat" subtitle="Preparing channels and messages" />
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

                <div className="mx-auto max-w-7xl p-4 md:p-8">
                    <div className="grid min-h-[calc(100vh-140px)] gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
                        <aside className="rounded-[28px] border border-white/10 bg-white/5 p-4 shadow-2xl shadow-cyan-950/10 backdrop-blur-xl">
                            <div className="mb-4">
                                <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
                                    Channels
                                </div>
                                <h1 className="mt-3 text-2xl font-bold">Chat</h1>
                                <p className="mt-1 text-sm text-slate-400">
                                    Shared workspace communication
                                </p>
                            </div>

                            <div className="mb-4 flex gap-2 overflow-x-auto lg:hidden">
                                {channels.map((channel) => (
                                    <button
                                        key={channel.id}
                                        onClick={() => setActiveChannel(channel.slug)}
                                        className={`shrink-0 rounded-2xl border px-4 py-2 text-sm transition ${
                                            activeChannel === channel.slug
                                                ? "border-cyan-400/20 bg-cyan-500/10 text-cyan-300"
                                                : "border-white/10 bg-slate-900/50 text-white"
                                        }`}
                                    >
                                        {channel.name}
                                    </button>
                                ))}
                            </div>

                            <div className="hidden space-y-2 lg:block">
                                {channels.map((channel) => (
                                    <button
                                        key={channel.id}
                                        onClick={() => setActiveChannel(channel.slug)}
                                        className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                                            activeChannel === channel.slug
                                                ? "border-cyan-400/20 bg-cyan-500/10 text-cyan-300"
                                                : "border-white/10 bg-slate-900/50 text-white hover:bg-white/[0.04]"
                                        }`}
                                    >
                                        <div>
                                            <div className="font-semibold">{channel.name}</div>
                                            <div className="mt-1 text-xs text-slate-400">
                                                {sidebarTypingMap.get(channel.slug)
                                                    ? "Someone is typing..."
                                                    : channel.is_admin_only
                                                        ? "Admins only"
                                                        : "Everyone"}
                                            </div>
                                        </div>

                                        <span
                                            className={`h-2.5 w-2.5 rounded-full ${
                                                sidebarTypingMap.get(channel.slug)
                                                    ? "bg-emerald-400 animate-pulse"
                                                    : channel.is_admin_only
                                                        ? "bg-violet-400"
                                                        : "bg-cyan-400"
                                            }`}
                                        />
                                    </button>
                                ))}
                            </div>
                        </aside>

                        <section className="flex min-h-[70vh] flex-col rounded-[28px] border border-white/10 bg-white/5 shadow-2xl shadow-violet-950/10 backdrop-blur-xl">
                            <div className="flex flex-col gap-4 border-b border-white/10 px-5 py-4 md:px-6">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <div className="text-lg font-semibold text-white">
                                            {activeChannelData?.name || "Channel"}
                                        </div>
                                        <div className="mt-1 text-sm text-slate-400">
                                            {activeChannelData?.is_admin_only
                                                ? "Private admin discussion"
                                                : "Shared team conversation"}
                                        </div>
                                    </div>

                                    <div className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                                        {onlineUsers.length} online
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {onlineUsers.length === 0 ? (
                                        <div className="text-xs text-slate-500">No one online</div>
                                    ) : (
                                        onlineUsers.map((user) => (
                                            <div
                                                key={user.user_id}
                                                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-300"
                                            >
                                                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                                                <span>{user.display_name}</span>
                                                <span
                                                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                                                        user.role === "admin"
                                                            ? "bg-cyan-500/10 text-cyan-300"
                                                            : "bg-white/5 text-slate-400"
                                                    }`}
                                                >
                          {user.role}
                        </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 md:px-6">
                                {messages.length === 0 ? (
                                    <div className="flex h-full items-center justify-center">
                                        <div className="w-full max-w-md">
                                            <EmptyState
                                                icon="💬"
                                                title="No messages yet"
                                                description="Start the conversation with the first message."
                                                compact
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    messages.map((msg) => {
                                        const mine = msg.user_id === me?.id;

                                        return (
                                            <div
                                                key={msg.id}
                                                className={`flex ${mine ? "justify-end" : "justify-start"}`}
                                            >
                                                <div className="max-w-[85%] rounded-2xl border border-white/10 bg-slate-950/50 p-4 shadow-lg shadow-slate-950/10">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <div className="font-semibold text-white">
                                                            {msg.sender_display_name}
                                                        </div>
                                                        <span
                                                            className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                                                                msg.sender_role === "admin"
                                                                    ? "border border-cyan-400/15 bg-cyan-500/10 text-cyan-300"
                                                                    : "border border-white/10 bg-white/[0.04] text-slate-300"
                                                            }`}
                                                        >
                              {msg.sender_role}
                            </span>
                                                    </div>

                                                    <div className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-200">
                                                        {msg.message}
                                                    </div>

                                                    <div className="mt-3 text-xs text-slate-500">
                                                        {new Date(msg.created_at).toLocaleString()}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}

                                {filteredTypingUsers.length > 0 && (
                                    <div className="flex justify-start">
                                        <div className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 shadow-lg shadow-slate-950/10">
                                            <div className="flex items-center gap-3">
                                                <div className="text-sm text-slate-300">
                                                    {filteredTypingUsers.map((u) => u.display_name).join(", ")} typing
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <span className="h-2 w-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.2s]" />
                                                    <span className="h-2 w-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.1s]" />
                                                    <span className="h-2 w-2 rounded-full bg-cyan-400 animate-bounce" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div ref={messagesEndRef} />
                            </div>

                            <div className="border-t border-white/10 p-4 md:p-5">
                                <div className="rounded-[24px] border border-cyan-400/10 bg-slate-900/40 p-3">
                                    <div className="flex flex-col gap-3 sm:flex-row">
                    <textarea
                        value={message}
                        onChange={(e) => handleTypingChange(e.target.value)}
                        placeholder={`Message #${activeChannel}`}
                        className="min-h-[56px] flex-1 rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                    />

                                        <button
                                            onClick={sendMessage}
                                            disabled={sending || !message.trim()}
                                            className="rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-400 hover:to-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {sending ? "Sending..." : "Send"}
                                        </button>
                                    </div>

                                    <div className="mt-2 text-xs text-slate-500">
                                        Live channel presence and typing activity enabled
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    );
}