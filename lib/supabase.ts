import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

// Server-side only. Uses the secret key, which bypasses Row Level Security (little overkill).
export function supabaseAdmin(): SupabaseClient {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) throw new Error("Supabase environment variables are missing");
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}