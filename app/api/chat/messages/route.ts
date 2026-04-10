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
        .select("id, email, role, business_name, nickname")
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

async function getChannelOrError(
    supabase: ReturnType<typeof createServerSupabaseClient>,
    slug: string
) {
    const { data: channel, error } = await supabase
        .from("chat_channels")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

    if (error) {
        return { error };
    }

    if (!channel) {
        return { error: { message: "Channel not found" } };
    }

    return { channel };
}

export async function GET(req: Request) {
    try {
        const auth = await getAuthedSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase, profile } = auth;

        const { searchParams } = new URL(req.url);
        const slug = searchParams.get("channel") || "general";

        const channelResult = await getChannelOrError(supabase, slug);
        if ("error" in channelResult) {
            return NextResponse.json({ error: channelResult.error.message }, { status: 404 });
        }

        const { channel } = channelResult;

        if (channel.is_admin_only && profile.role !== "admin") {
            return NextResponse.json({ error: "Admin channel only" }, { status: 403 });
        }

        const { data, error } = await supabase
            .from("chat_messages")
            .select(`
        id,
        message,
        created_at,
        channel_id,
        user_id,
        user_profiles (
          email,
          role,
          business_name,
          nickname
        )
      `)
            .eq("channel_id", channel.id)
            .order("created_at", { ascending: true })
            .limit(200);

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        const formatted = (data || []).map((msg: any) => ({
            id: msg.id,
            message: msg.message,
            created_at: msg.created_at,
            channel_id: msg.channel_id,
            user_id: msg.user_id,
            sender_email: msg.user_profiles?.email || "Unknown",
            sender_role: msg.user_profiles?.role || "user",
            sender_business_name: msg.user_profiles?.business_name || "My Business",
            sender_nickname: msg.user_profiles?.nickname || null,
            sender_display_name:
                msg.user_profiles?.nickname?.trim() || msg.user_profiles?.email || "Unknown",
        }));

        return NextResponse.json({
            channel,
            messages: formatted,
        });
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const auth = await getAuthedSupabase(req);
        if ("error" in auth) return auth.error;

        const { supabase, profile } = auth;
        const { channel_slug, message } = await req.json();

        if (!channel_slug || !message?.trim()) {
            return NextResponse.json(
                { error: "Channel and message are required" },
                { status: 400 }
            );
        }

        if (message.trim().length > 1000) {
            return NextResponse.json({ error: "Message is too long" }, { status: 400 });
        }

        const channelResult = await getChannelOrError(supabase, channel_slug);
        if ("error" in channelResult) {
            return NextResponse.json({ error: channelResult.error.message }, { status: 404 });
        }

        const { channel } = channelResult;

        if (channel.is_admin_only && profile.role !== "admin") {
            return NextResponse.json({ error: "Admin channel only" }, { status: 403 });
        }

        const { data, error } = await supabase
            .from("chat_messages")
            .insert([
                {
                    channel_id: channel.id,
                    user_id: profile.id,
                    message: message.trim(),
                },
            ])
            .select(`
        id,
        message,
        created_at,
        channel_id,
        user_id,
        user_profiles (
          email,
          role,
          business_name,
          nickname
        )
      `)
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({
            id: data.id,
            message: data.message,
            created_at: data.created_at,
            channel_id: data.channel_id,
            user_id: data.user_id,
            sender_email: data.user_profiles?.email || "Unknown",
            sender_role: data.user_profiles?.role || "user",
            sender_business_name: data.user_profiles?.business_name || "My Business",
            sender_nickname: data.user_profiles?.nickname || null,
            sender_display_name:
                data.user_profiles?.nickname?.trim() || data.user_profiles?.email || "Unknown",
        });
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}