import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BYTES = 100_000;

export async function POST(req: Request) {
  const text = await req.text();
  if (text.length > MAX_BYTES) {
    return NextResponse.json({ error: "Too large" }, { status: 413 });
  }

  let body: { sessionId?: unknown; answers?: unknown };
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { sessionId, answers } = body;
  if (
    typeof sessionId !== "string" ||
    !UUID.test(sessionId) ||
    typeof answers !== "object" ||
    answers === null ||
    Array.isArray(answers)
  ) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const db = supabaseAdmin();

  // Only rows that are not completed yet can be written, so saved data is never overwritten.
  const { data, error } = await db
    .from("sessions")
    .update({ answers, completed: true, updated_at: new Date().toISOString() })
    .eq("id", sessionId)
    .eq("completed", false)
    .select("id");

  if (error) {
    console.error("Saving answers failed:", error);
    return NextResponse.json({ error: "Could not save" }, { status: 500 });
  }

  if (!data || data.length === 0) {
    // Nothing updated: either already saved (a retry, which is fine) or an unknown session.
    const { data: row } = await db
      .from("sessions")
      .select("completed")
      .eq("id", sessionId)
      .maybeSingle();

    if (row?.completed) return NextResponse.json({ ok: true });
    return NextResponse.json({ error: "Unknown session" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}