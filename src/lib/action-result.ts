export type ActionResult =
  | { ok: true; message?: string; inviteUrl?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };
