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

        const { data, error } = await supabase
            .from("app_settings")
            .select("*")
            .eq("user_id", user.id)
            .maybeSingle();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        if (!data) {
            const { data: created, error: insertError } = await supabase
                .from("app_settings")
                .insert([
                    {
                        user_id: user.id,
                        business_name: "My Business",
                        currency: "USD",
                        low_stock_threshold: 5,
                    },
                ])
                .select()
                .single();

            if (insertError) {
                return NextResponse.json({ error: insertError.message }, { status: 500 });
            }

            return NextResponse.json(created);
        }

        return NextResponse.json(data);
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const auth = await getAuthedSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase, user } = auth;

        const { business_name, currency, low_stock_threshold } = await req.json();

        if (!business_name || !currency || low_stock_threshold === undefined) {
            return NextResponse.json(
                { error: "Business name, currency, and low stock threshold are required" },
                { status: 400 }
            );
        }

        if (Number(low_stock_threshold) < 0) {
            return NextResponse.json(
                { error: "Low stock threshold cannot be negative" },
                { status: 400 }
            );
        }

        const { data: existing, error: existingError } = await supabase
            .from("app_settings")
            .select("id")
            .eq("user_id", user.id)
            .maybeSingle();

        if (existingError) {
            return NextResponse.json({ error: existingError.message }, { status: 500 });
        }

        if (!existing) {
            const { data, error } = await supabase
                .from("app_settings")
                .insert([
                    {
                        user_id: user.id,
                        business_name,
                        currency,
                        low_stock_threshold: Number(low_stock_threshold),
                    },
                ])
                .select()
                .single();

            if (error) {
                return NextResponse.json({ error: error.message }, { status: 500 });
            }

            return NextResponse.json(data);
        }

        const { data, error } = await supabase
            .from("app_settings")
            .update({
                business_name,
                currency,
                low_stock_threshold: Number(low_stock_threshold),
                updated_at: new Date().toISOString(),
            })
            .eq("id", existing.id)
            .eq("user_id", user.id)
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}