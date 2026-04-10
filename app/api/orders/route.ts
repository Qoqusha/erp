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
            .from("orders")
            .select("*, products(name, price)")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        const formatted = (data || []).map((order: any) => ({
            ...order,
            product_name: order.products?.name || "Unknown Product",
            status: order.status || "pending",
        }));

        return NextResponse.json(formatted);
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const auth = await getAuthedSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase, user } = auth;

        const { product_id, quantity } = await req.json();

        if (!product_id || !quantity || Number(quantity) < 1) {
            return NextResponse.json(
                { error: "Product and valid quantity are required" },
                { status: 400 }
            );
        }

        const { data: product, error: productError } = await supabase
            .from("products")
            .select("*")
            .eq("id", product_id)
            .eq("user_id", user.id)
            .single();

        if (productError || !product) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        if (Number(product.stock) < Number(quantity)) {
            return NextResponse.json({ error: "Not enough stock" }, { status: 400 });
        }

        const total = Number(product.price) * Number(quantity);

        const { error: orderError } = await supabase.from("orders").insert([
            {
                product_id,
                quantity: Number(quantity),
                total,
                user_id: user.id,
                status: "pending",
            },
        ]);

        if (orderError) {
            return NextResponse.json({ error: orderError.message }, { status: 500 });
        }

        const { error: stockError } = await supabase
            .from("products")
            .update({ stock: Number(product.stock) - Number(quantity) })
            .eq("id", product_id)
            .eq("user_id", user.id);

        if (stockError) {
            return NextResponse.json({ error: stockError.message }, { status: 500 });
        }

        return NextResponse.json({ message: "Order created successfully" });
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const auth = await getAuthedSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase, user } = auth;

        const { id, quantity, status } = await req.json();

        if (!id) {
            return NextResponse.json({ error: "Order id is required" }, { status: 400 });
        }

        const { data: order, error: orderFetchError } = await supabase
            .from("orders")
            .select("*")
            .eq("id", id)
            .eq("user_id", user.id)
            .single();

        if (orderFetchError || !order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        const updatePayload: Record<string, any> = {};

        if (status !== undefined) {
            if (!["pending", "completed", "canceled"].includes(status)) {
                return NextResponse.json({ error: "Invalid status" }, { status: 400 });
            }

            updatePayload.status = status;
        }

        if (quantity !== undefined) {
            if (Number(quantity) < 1) {
                return NextResponse.json(
                    { error: "Valid quantity is required" },
                    { status: 400 }
                );
            }

            const { data: product, error: productError } = await supabase
                .from("products")
                .select("*")
                .eq("id", order.product_id)
                .eq("user_id", user.id)
                .single();

            if (productError || !product) {
                return NextResponse.json({ error: "Product not found" }, { status: 404 });
            }

            const oldQuantity = Number(order.quantity);
            const newQuantity = Number(quantity);
            const difference = newQuantity - oldQuantity;

            if (difference > 0 && Number(product.stock) < difference) {
                return NextResponse.json({ error: "Not enough stock" }, { status: 400 });
            }

            const newTotal = Number(product.price) * newQuantity;
            const newStock = Number(product.stock) - difference;

            updatePayload.quantity = newQuantity;
            updatePayload.total = newTotal;

            const { error: updateStockError } = await supabase
                .from("products")
                .update({
                    stock: newStock,
                })
                .eq("id", product.id)
                .eq("user_id", user.id);

            if (updateStockError) {
                return NextResponse.json({ error: updateStockError.message }, { status: 500 });
            }
        }

        const { error: updateOrderError } = await supabase
            .from("orders")
            .update(updatePayload)
            .eq("id", id)
            .eq("user_id", user.id);

        if (updateOrderError) {
            return NextResponse.json({ error: updateOrderError.message }, { status: 500 });
        }

        return NextResponse.json({ message: "Order updated successfully" });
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
            return NextResponse.json({ error: "Order id is required" }, { status: 400 });
        }

        const { data: order, error: orderFetchError } = await supabase
            .from("orders")
            .select("*")
            .eq("id", id)
            .eq("user_id", user.id)
            .single();

        if (orderFetchError || !order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        const { data: product, error: productError } = await supabase
            .from("products")
            .select("*")
            .eq("id", order.product_id)
            .eq("user_id", user.id)
            .single();

        if (productError || !product) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        const restoredStock = Number(product.stock) + Number(order.quantity);

        const { error: deleteOrderError } = await supabase
            .from("orders")
            .delete()
            .eq("id", id)
            .eq("user_id", user.id);

        if (deleteOrderError) {
            return NextResponse.json({ error: deleteOrderError.message }, { status: 500 });
        }

        const { error: updateStockError } = await supabase
            .from("products")
            .update({
                stock: restoredStock,
            })
            .eq("id", product.id)
            .eq("user_id", user.id);

        if (updateStockError) {
            return NextResponse.json({ error: updateStockError.message }, { status: 500 });
        }

        return NextResponse.json({ message: "Order deleted successfully" });
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}