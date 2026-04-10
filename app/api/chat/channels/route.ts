import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";

function getTokenFromRequest(req: Request) {
    const authHeader = req.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return null;
    }

    return authHeader.split(" ")[1];
}

async function getAuthedSupabase(req: Request) {
    const token = getTokenFromRequest(req);

    if (!token) {
        return {
            error: NextResponse.json({ error: "No token provided" }, { status: 401 }),
        };
    }

    const supabase = createServerSupabaseClient(token);

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
        return {
            error: NextResponse.json({ error: "Invalid user" }, { status: 401 }),
        };
    }

    const { data: profile, error: profileError } = await supabase
        .from("user_profiles")
        .select("id, email, role, business_name")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError) {
        return {
            error: NextResponse.json({ error: profileError.message }, { status: 500 }),
        };
    }

    if (!profile) {
        return {
            error: NextResponse.json({ error: "Profile not found" }, { status: 404 }),
        };
    }

    return { supabase, user, profile };
}

export async function GET(req: Request) {
    try {
        const auth = await getAuthedSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase, profile } = auth;

        const { data, error } = await supabase
            .from("chat_channels")
            .select("*")
            .order("created_at", { ascending: true });

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        const visibleChannels = (data || []).filter((channel) => {
            if (!channel.is_admin_only) return true;
            return profile.role === "admin";
        });

        return NextResponse.json(visibleChannels);
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}