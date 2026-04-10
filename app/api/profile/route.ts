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

    return { supabase, user };
}

export async function GET(req: Request) {
    try {
        const auth = await getAuthedSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase, user } = auth;

        const { data: profile, error } = await supabase
            .from("user_profiles")
            .select("id, email, role, business_name, nickname, created_at, updated_at")
            .eq("id", user.id)
            .maybeSingle();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        const safeProfile = profile || {
            id: user.id,
            email: user.email || "",
            role: "user",
            business_name: "My Business",
            nickname: null,
            created_at: null,
            updated_at: null,
        };

        return NextResponse.json(safeProfile);
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const auth = await getAuthedSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase, user } = auth;
        const body = await req.json();

        const nicknameValue = typeof body.nickname === "string" ? body.nickname.trim() : "";

        if (nicknameValue.length > 30) {
            return NextResponse.json(
                { error: "Nickname must be 30 characters or less" },
                { status: 400 }
            );
        }

        const nickname = nicknameValue === "" ? null : nicknameValue;

        const { data, error } = await supabase
            .from("user_profiles")
            .update({
                nickname,
                updated_at: new Date().toISOString(),
            })
            .eq("id", user.id)
            .select("id, email, role, business_name, nickname, created_at, updated_at")
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}