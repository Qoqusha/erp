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
            .from("products")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const auth = await getAuthedSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase, user } = auth;

        const { name, price, stock, type } = await req.json();

        if (!name || price === undefined || stock === undefined) {
            return NextResponse.json(
                { error: "Name, price, and stock are required" },
                { status: 400 }
            );
        }

        if (Number(price) < 0) {
            return NextResponse.json(
                { error: "Price cannot be negative" },
                { status: 400 }
            );
        }

        if (Number(stock) < 0) {
            return NextResponse.json(
                { error: "Stock cannot be negative" },
                { status: 400 }
            );
        }

        const { data, error } = await supabase
            .from("products")
            .insert([
                {
                    user_id: user.id,
                    name,
                    price: Number(price),
                    stock: Number(stock),
                    type: type || null,
                },
            ])
            .select();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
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

        const { id, name, price, stock, type } = await req.json();

        if (!id || !name || price === undefined || stock === undefined) {
            return NextResponse.json(
                { error: "Id, name, price, and stock are required" },
                { status: 400 }
            );
        }

        if (Number(price) < 0) {
            return NextResponse.json(
                { error: "Price cannot be negative" },
                { status: 400 }
            );
        }

        if (Number(stock) < 0) {
            return NextResponse.json(
                { error: "Stock cannot be negative" },
                { status: 400 }
            );
        }

        const { data, error } = await supabase
            .from("products")
            .update({
                name,
                price: Number(price),
                stock: Number(stock),
                type: type || null,
            })
            .eq("id", id)
            .eq("user_id", user.id)
            .select();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const auth = await getAuthedSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase, user } = auth;

        const { id } = await req.json();

        if (!id) {
            return NextResponse.json({ error: "Product id is required" }, { status: 400 });
        }

        const { error } = await supabase
            .from("products")
            .delete()
            .eq("id", id)
            .eq("user_id", user.id);

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ message: "Product deleted successfully" });
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}