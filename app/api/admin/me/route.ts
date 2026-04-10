import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";

function getTokenFromRequest(req: Request) {
    const authHeader = req.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return null;
    }

    return authHeader.split(" ")[1];
}

export async function GET(req: Request) {
    try {
        const token = getTokenFromRequest(req);

        if (!token) {
            return NextResponse.json({ error: "No token provided" }, { status: 401 });
        }

        const supabase = createServerSupabaseClient(token);

        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
            return NextResponse.json({ error: "Invalid user" }, { status: 401 });
        }

        const { data: profile, error: profileError } = await supabase
            .from("user_profiles")
            .select("id, email, role, business_name, created_at, updated_at")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) {
            return NextResponse.json({ error: profileError.message }, { status: 500 });
        }

        if (!profile) {
            return NextResponse.json(
                {
                    id: user.id,
                    email: user.email || "",
                    role: "user",
                    business_name: "My Business",
                    created_at: null,
                    updated_at: null,
                    is_admin: false,
                },
                { status: 200 }
            );
        }

        return NextResponse.json({
            ...profile,
            is_admin: profile.role === "admin",
        });
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}