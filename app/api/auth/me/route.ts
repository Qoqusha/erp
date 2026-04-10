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
            error,
        } = await supabase.auth.getUser();

        if (error || !user) {
            return NextResponse.json({ error: "Invalid user" }, { status: 401 });
        }

        return NextResponse.json({
            id: user.id,
            email: user.email,
        });
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}