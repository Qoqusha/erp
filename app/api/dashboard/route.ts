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

        const { data: orders, error: ordersError } = await supabase
            .from("orders")
            .select("id, total, quantity, created_at, products(name)")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        const { data: products, error: productsError } = await supabase
            .from("products")
            .select("id, stock, name")
            .eq("user_id", user.id);

        const { data: profiles, error: profilesError } = await supabase
            .from("personal_profiles")
            .select("id, name, monthly_salary")
            .eq("user_id", user.id);

        const { data: expenses, error: expensesError } = await supabase
            .from("personal_expenses")
            .select("id, person_id, title, amount, expense_date, created_at")
            .eq("user_id", user.id);

        const { data: notes, error: notesError } = await supabase
            .from("personal_notes")
            .select("id, person_id, title, content, note_date, reminder_date, is_done, created_at")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        const { data: settingsData, error: settingsError } = await supabase
            .from("app_settings")
            .select("business_name, currency, low_stock_threshold")
            .eq("user_id", user.id)
            .maybeSingle();

        if (
            ordersError ||
            productsError ||
            profilesError ||
            expensesError ||
            notesError ||
            settingsError
        ) {
            return NextResponse.json(
                {
                    error:
                        ordersError?.message ||
                        productsError?.message ||
                        profilesError?.message ||
                        expensesError?.message ||
                        notesError?.message ||
                        settingsError?.message ||
                        "Failed to load dashboard data",
                },
                { status: 500 }
            );
        }

        const settings = settingsData || {
            business_name: "My Business",
            currency: "USD",
            low_stock_threshold: 5,
        };

        const totalRevenue = (orders || []).reduce(
            (sum: number, order: any) => sum + Number(order.total || 0),
            0
        );

        const totalOrders = (orders || []).length;
        const totalProducts = (products || []).length;

        const totalStock = (products || []).reduce(
            (sum: number, product: any) => sum + Number(product.stock || 0),
            0
        );

        const totalBudget = (profiles || []).reduce(
            (sum: number, profile: any) => sum + Number(profile.monthly_salary || 0),
            0
        );

        const moneySpent = (expenses || []).reduce(
            (sum: number, expense: any) => sum + Number(expense.amount || 0),
            0
        );

        const moneyAvailable = totalBudget - moneySpent;

        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const monthlySpending = (expenses || []).reduce((sum: number, expense: any) => {
            const date = new Date(expense.expense_date);
            const sameMonth =
                date.getMonth() === currentMonth && date.getFullYear() === currentYear;

            return sameMonth ? sum + Number(expense.amount || 0) : sum;
        }, 0);

        const recentOrders = (orders || []).slice(0, 5).map((order: any) => ({
            id: order.id,
            total: order.total,
            quantity: order.quantity,
            created_at: order.created_at,
            product_name: order.products?.name || "Unknown Product",
        }));

        const lowStockProducts = (products || [])
            .filter(
                (product: any) =>
                    Number(product.stock || 0) <= Number(settings.low_stock_threshold || 5)
            )
            .slice(0, 5);

        const perPersonExpenses = (profiles || []).map((profile: any) => {
            const personExpenses = (expenses || []).filter(
                (expense: any) => expense.person_id === profile.id
            );

            const totalExpenses = personExpenses.reduce(
                (sum: number, expense: any) => sum + Number(expense.amount || 0),
                0
            );

            return {
                id: profile.id,
                name: profile.name,
                monthly_salary: Number(profile.monthly_salary || 0),
                total_expenses: totalExpenses,
                available_money: Number(profile.monthly_salary || 0) - totalExpenses,
            };
        });

        return NextResponse.json({
            settings,
            personal: {
                totalBudget,
                moneySpent,
                moneyAvailable,
                monthlySpending,
                profiles: profiles || [],
                perPersonExpenses,
                notes: notes || [],
            },
            orders: {
                totalRevenue,
                totalOrders,
                totalProducts,
                totalStock,
                recentOrders,
                lowStockProducts,
            },
        });
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}