import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
    if (!token)
      return NextResponse.json(
        { error: "Masuk lewat Dashboard." },
        { status: 401 },
      );
    const supabase = getSupabase(false, token);
    const {
      data: { user },
    } = await supabase.auth.getUser(token);
    if (!user)
      return NextResponse.json(
        { error: "Masuk kembali lewat Dashboard." },
        { status: 401 },
      );
    const body = await req.json();
    const cleanSlug = String(body.slug || "")
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "");

    if (!cleanSlug) {
      return NextResponse.json(
        { error: "Nama link wajib diisi." },
        { status: 400 },
      );
    }
    const reserved = ["dashboard", "editor", "api", "admin", "login"];
    if (reserved.includes(cleanSlug)) {
      return NextResponse.json(
        {
          error: "Nama link tersebut tidak tersedia, silakan pilih nama lain.",
        },
        { status: 400 },
      );
    }
    if (body.edit) {
      const { data, error } = await supabase
        .from("invitations")
        .update({ config: body.config })
        .eq("owner_id", user.id)
        .eq("slug", cleanSlug)
        .select("slug")
        .maybeSingle();
      if (error || !data)
        return NextResponse.json(
          { error: "Tidak dapat memperbarui undangan." },
          { status: 403 },
        );
      return NextResponse.json(data);
    }
    const { data: existing } = await supabase
      .from("invitations")
      .select("id")
      .eq("slug", cleanSlug)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "Link undangan sudah dipakai, silakan pilih nama lain." },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("invitations")
      .insert({
        slug: cleanSlug,
        owner_id: user.id,
        status: "active",
        config: body.config,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.code === "23505" ? "Link undangan sudah dipakai." : "Gagal menyimpan undangan." },
        { status: 400 },
      );
    }

    return NextResponse.json({ success: true, slug: data.slug });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : JSON.stringify(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
