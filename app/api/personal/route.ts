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

        const { data: profiles, error: profilesError } = await supabase
            .from("personal_profiles")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        const { data: expenses, error: expensesError } = await supabase
            .from("personal_expenses")
            .select("*, personal_profiles(name)")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        const { data: notes, error: notesError } = await supabase
            .from("personal_notes")
            .select("*, personal_profiles(name)")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        if (profilesError || expensesError || notesError) {
            return NextResponse.json(
                {
                    error:
                        profilesError?.message ||
                        expensesError?.message ||
                        notesError?.message ||
                        "Failed to load personal data",
                },
                { status: 500 }
            );
        }

        const formattedExpenses = (expenses || []).map((expense: any) => ({
            ...expense,
            person_name: expense.personal_profiles?.name || "Unknown",
        }));

        const formattedNotes = (notes || []).map((note: any) => ({
            ...note,
            person_name: note.personal_profiles?.name || "General",
        }));

        return NextResponse.json({
            profiles: profiles || [],
            expenses: formattedExpenses,
            notes: formattedNotes,
        });
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const auth = await getAuthedSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase, user } = auth;
        const body = await req.json();
        const { type } = body;

        if (type === "profile") {
            const { name, monthly_salary } = body;

            if (!name) {
                return NextResponse.json({ error: "Name is required" }, { status: 400 });
            }

            const { data, error } = await supabase
                .from("personal_profiles")
                .insert([
                    {
                        user_id: user.id,
                        name,
                        monthly_salary: Number(monthly_salary || 0),
                    },
                ])
                .select();

            if (error) {
                return NextResponse.json({ error: error.message }, { status: 500 });
            }

            return NextResponse.json(data);
        }

        if (type === "expense") {
            const { person_id, title, amount, expense_date } = body;

            if (!person_id || !title || amount === undefined) {
                return NextResponse.json(
                    { error: "Person, title, and amount are required" },
                    { status: 400 }
                );
            }

            const { data: profile, error: profileError } = await supabase
                .from("personal_profiles")
                .select("id")
                .eq("id", person_id)
                .eq("user_id", user.id)
                .single();

            if (profileError || !profile) {
                return NextResponse.json({ error: "Profile not found" }, { status: 404 });
            }

            const { data, error } = await supabase
                .from("personal_expenses")
                .insert([
                    {
                        user_id: user.id,
                        person_id,
                        title,
                        amount: Number(amount),
                        expense_date: expense_date || new Date().toISOString().slice(0, 10),
                    },
                ])
                .select();

            if (error) {
                return NextResponse.json({ error: error.message }, { status: 500 });
            }

            return NextResponse.json(data);
        }

        if (type === "note") {
            const { person_id, title, content, note_date, reminder_date } = body;

            if (!title) {
                return NextResponse.json({ error: "Title is required" }, { status: 400 });
            }

            if (person_id) {
                const { data: profile, error: profileError } = await supabase
                    .from("personal_profiles")
                    .select("id")
                    .eq("id", person_id)
                    .eq("user_id", user.id)
                    .single();

                if (profileError || !profile) {
                    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
                }
            }

            const { data, error } = await supabase
                .from("personal_notes")
                .insert([
                    {
                        user_id: user.id,
                        person_id: person_id || null,
                        title,
                        content: content || null,
                        note_date: note_date || new Date().toISOString().slice(0, 10),
                        reminder_date: reminder_date || null,
                        is_done: false,
                    },
                ])
                .select();

            if (error) {
                return NextResponse.json({ error: error.message }, { status: 500 });
            }

            return NextResponse.json(data);
        }

        return NextResponse.json({ error: "Invalid type" }, { status: 400 });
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
        const { type } = body;

        if (type === "profile") {
            const { id, name, monthly_salary } = body;

            if (!id || !name) {
                return NextResponse.json({ error: "Id and name are required" }, { status: 400 });
            }

            const { data, error } = await supabase
                .from("personal_profiles")
                .update({
                    name,
                    monthly_salary: Number(monthly_salary || 0),
                })
                .eq("id", id)
                .eq("user_id", user.id)
                .select();

            if (error) {
                return NextResponse.json({ error: error.message }, { status: 500 });
            }

            return NextResponse.json(data);
        }

        if (type === "expense") {
            const { id, person_id, title, amount, expense_date } = body;

            if (!id || !person_id || !title || amount === undefined) {
                return NextResponse.json(
                    { error: "Id, person, title, and amount are required" },
                    { status: 400 }
                );
            }

            const { data: profile, error: profileError } = await supabase
                .from("personal_profiles")
                .select("id")
                .eq("id", person_id)
                .eq("user_id", user.id)
                .single();

            if (profileError || !profile) {
                return NextResponse.json({ error: "Profile not found" }, { status: 404 });
            }

            const { data, error } = await supabase
                .from("personal_expenses")
                .update({
                    person_id,
                    title,
                    amount: Number(amount),
                    expense_date: expense_date || new Date().toISOString().slice(0, 10),
                })
                .eq("id", id)
                .eq("user_id", user.id)
                .select();

            if (error) {
                return NextResponse.json({ error: error.message }, { status: 500 });
            }

            return NextResponse.json(data);
        }

        if (type === "note") {
            const { id, person_id, title, content, note_date, reminder_date, is_done } = body;

            if (!id || !title) {
                return NextResponse.json({ error: "Id and title are required" }, { status: 400 });
            }

            if (person_id) {
                const { data: profile, error: profileError } = await supabase
                    .from("personal_profiles")
                    .select("id")
                    .eq("id", person_id)
                    .eq("user_id", user.id)
                    .single();

                if (profileError || !profile) {
                    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
                }
            }

            const { data, error } = await supabase
                .from("personal_notes")
                .update({
                    person_id: person_id || null,
                    title,
                    content: content || null,
                    note_date: note_date || new Date().toISOString().slice(0, 10),
                    reminder_date: reminder_date || null,
                    is_done: Boolean(is_done),
                })
                .eq("id", id)
                .eq("user_id", user.id)
                .select();

            if (error) {
                return NextResponse.json({ error: error.message }, { status: 500 });
            }

            return NextResponse.json(data);
        }

        return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const auth = await getAuthedSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase, user } = auth;
        const body = await req.json();
        const { type, id } = body;

        if (!id || !type) {
            return NextResponse.json({ error: "Type and id are required" }, { status: 400 });
        }

        if (type === "profile") {
            const { error } = await supabase
                .from("personal_profiles")
                .delete()
                .eq("id", id)
                .eq("user_id", user.id);

            if (error) {
                return NextResponse.json({ error: error.message }, { status: 500 });
            }

            return NextResponse.json({ message: "Profile deleted successfully" });
        }

        if (type === "expense") {
            const { error } = await supabase
                .from("personal_expenses")
                .delete()
                .eq("id", id)
                .eq("user_id", user.id);

            if (error) {
                return NextResponse.json({ error: error.message }, { status: 500 });
            }

            return NextResponse.json({ message: "Expense deleted successfully" });
        }

        if (type === "note") {
            const { error } = await supabase
                .from("personal_notes")
                .delete()
                .eq("id", id)
                .eq("user_id", user.id);

            if (error) {
                return NextResponse.json({ error: error.message }, { status: 500 });
            }

            return NextResponse.json({ message: "Note deleted successfully" });
        }

        return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}