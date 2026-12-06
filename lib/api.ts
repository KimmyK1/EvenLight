import type { Group } from "./types";

export async function startSession(
  website: string
): Promise<{ sessionId: string; group: Group }> {
  const res = await fetch("/api/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ website }),
  });
  if (!res.ok) throw new Error("Could not start session");
  return res.json();
}

export async function submitAnswers(
  sessionId: string,
  answers: Record<string, unknown>
): Promise<void> {
  const res = await fetch("/api/responses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, answers }),
    keepalive: true, // lets the request finish even if the tab is closed right after
  });
  if (!res.ok) throw new Error("Could not save answers");
}