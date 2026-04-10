import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"
import { verifyToken } from "../../../lib/auth";

export async function GET(req: Request) {
    const token = req.headers.get("authorization")?.split(" ")[1];

    if (!token) {
        return NextResponse.json({ error: "No token" }, { status: 401 });
    }

    const user: any = verifyToken(token);

    if (!user) {
        return NextResponse.json({ error: "Invalid token" }, { status: 403 });
    }

    // Orders
    const { data: orders } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", user.id);

    // Products
    const { data: products } = await supabase
        .from("products")
        .select("*")
        .eq("user_id", user.id);

    const totalRevenue = orders?.reduce((sum, o) => sum + Number(o.total), 0) || 0;
    const totalOrders = orders?.length || 0;
    const totalProducts = products?.length || 0;
    const totalStock = products?.reduce((sum, p) => sum + p.stock, 0) || 0;

    return NextResponse.json({
        totalRevenue,
        totalOrders,
        totalProducts,
        totalStock,
    });
}