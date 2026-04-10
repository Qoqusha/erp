import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";

function getTokenFromRequest(req: Request) {
    const authHeader = req.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return null;
    }

    return authHeader.split(" ")[1];
}

async function getAdminSupabase(req: Request) {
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
        .select("id, role, email")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError) {
        return {
            error: NextResponse.json({ error: profileError.message }, { status: 500 }),
        };
    }

    if (!profile || profile.role !== "admin") {
        return {
            error: NextResponse.json({ error: "Admin access required" }, { status: 403 }),
        };
    }

    return { supabase, user, profile };
}

export async function GET(req: Request) {
    try {
        const auth = await getAdminSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase } = auth;

        const { data, error } = await supabase
            .from("user_profiles")
            .update({
                role,
                updated_at: new Date().toISOString(),
            })
            .eq("id", user_id)
            .select("id, email, role, business_name, created_at, updated_at")
            .maybeSingle();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        if (!data) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data || []);
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const auth = await getAdminSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase, user } = auth;
        const { user_id, role } = await req.json();

        if (!user_id || !role) {
            return NextResponse.json({ error: "User id and role are required" }, { status: 400 });
        }

        if (!["admin", "user"].includes(role)) {
            return NextResponse.json({ error: "Invalid role" }, { status: 400 });
        }

        if (user_id === user.id && role !== "admin") {
            return NextResponse.json(
                { error: "You cannot remove your own admin role" },
                { status: 400 }
            );
        }

        const { data, error } = await supabase
            .from("user_profiles")
            .update({
                role,
                updated_at: new Date().toISOString(),
            })
            .eq("id", user_id)
            .select("id, email, role, business_name, created_at, updated_at")
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}