import type { Group } from "./types";

export async function startSession(): Promise<{ sessionId: string; group: Group }> {
  const res = await fetch("/api/session", { method: "POST" });
  if (!res.ok) throw new Error("Could not start session");
  return res.json();
}