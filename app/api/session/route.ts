import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: Request) {
  // Honeypot: people never see this field, simple bots fill it in hehe.
  const body = (await req.json().catch(() => ({}))) as { website?: unknown };
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ error: "Rejected" }, { status: 400 });
  }

  const db = supabaseAdmin();
  const env = process.env.VERCEL_ENV ?? "development";

  const { data, error } = await db
    .from("sessions")
    .insert({ env })
    .select("id, seq")
    .single();

  if (error || !data) {
    console.error("Session insert failed:", error);
    return NextResponse.json(
      {
        error: "Could not start session",
        detail: process.env.NODE_ENV === "development" ? error : undefined,
      },
      { status: 500 }
    );
  }

  // Rotate through the 4 groups in the order sessions are created.
  const group = ((Number(data.seq) - 1) % 4) + 1;

  const { error: updateError } = await db
    .from("sessions")
    .update({ group_number: group })
    .eq("id", data.id);

  if (updateError) {
    console.error("Group update failed:", updateError);
    return NextResponse.json({ error: "Could not assign group" }, { status: 500 });
  }

  return NextResponse.json({ sessionId: data.id, group });
}