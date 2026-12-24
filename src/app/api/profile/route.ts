import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      full_name?: string;
      email_reminder_enabled?: boolean;
    };

    const fullName =
      typeof body.full_name === "string" ? body.full_name.trim().slice(0, 100) : undefined;
    const reminderEnabled =
      typeof body.email_reminder_enabled === "boolean"
        ? body.email_reminder_enabled
        : undefined;

    if (fullName === undefined && reminderEnabled === undefined) {
      return NextResponse.json(
        { error: "Tidak ada perubahan profil yang dikirim." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        profile: {
          full_name: fullName ?? null,
          email_reminder_enabled: reminderEnabled ?? true,
        },
        persisted: false,
      });
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Silakan masuk untuk mengubah pengaturan profil." },
        { status: 401 }
      );
    }

    const updatePayload: {
      full_name?: string | null;
      email_reminder_enabled?: boolean;
    } = {};

    if (fullName !== undefined) {
      updatePayload.full_name = fullName.length > 0 ? fullName : null;
    }
    if (reminderEnabled !== undefined) {
      updatePayload.email_reminder_enabled = reminderEnabled;
    }

    const { data, error } = await supabase
      .from("profiles")
      .update(updatePayload)
      .eq("id", user.id)
      .select("id, email, full_name, email_reminder_enabled, reminder_time")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Gagal menyimpan perubahan profil." },
        { status: 500 }
      );
    }

    return NextResponse.json({ profile: data, persisted: true });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memperbarui profil." },
      { status: 500 }
    );
  }
}

