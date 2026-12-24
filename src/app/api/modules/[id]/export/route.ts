import { NextResponse } from "next/server";
import {
  buildModuleExportFilename,
  buildModuleExportMarkdown,
} from "@/lib/study/export-module";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { CurriculumModule } from "@/types/database";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  if (!id || id.length > 100) {
    return NextResponse.json(
      { error: "ID modul tidak valid." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk mengunduh modul." },
      { status: 401 }
    );
  }

  const { data: mod, error } = await supabase
    .from("curriculum_modules")
    .select("*")
    .eq("id", id)
    .maybeSingle<CurriculumModule>();

  if (error || !mod) {
    return NextResponse.json(
      { error: "Modul tidak ditemukan." },
      { status: 404 }
    );
  }

  const markdown = buildModuleExportMarkdown(mod);
  const filename = buildModuleExportFilename(mod);

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

