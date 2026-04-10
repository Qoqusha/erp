"use client";

import { useEffect, useState } from "react";
import PageLoader from "@/components/PageLoader";

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const [checking, setChecking] = useState(true);
    const [allowed, setAllowed] = useState(false);

    useEffect(() => {
        let mounted = true;

        const checkAuth = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    window.location.href = "/login";
                    return;
                }

                const res = await fetch("/api/auth/me", {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    cache: "no-store",
                });

                if (!res.ok) {
                    localStorage.removeItem("token");
                    window.location.href = "/login";
                    return;
                }

                if (mounted) {
                    setAllowed(true);
                }
            } catch {
                localStorage.removeItem("token");
                window.location.href = "/login";
            } finally {
                if (mounted) {
                    setChecking(false);
                }
            }
        };

        checkAuth();

        return () => {
            mounted = false;
        };
    }, []);

    if (checking) {
        return <PageLoader title="Checking Access" subtitle="Verifying your session" />;
    }

    if (!allowed) {
        return null;
    }

    return <>{children}</>;
}