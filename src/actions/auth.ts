"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { signIn, signOut } from "@/lib/auth";
import { WORKSPACE_COOKIE, getAppContext } from "@/lib/session";

export async function startDemo() {
  await signIn("demo", { intent: "demo", redirectTo: "/" });
}

export async function startGitHub(callbackUrl?: string) {
  await signIn("github", { redirectTo: callbackUrl || "/" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/login" });
}

export async function switchWorkspace(formData: FormData) {
  const workspaceId = String(formData.get("workspaceId") ?? "");
  const context = await getAppContext();
  if (!context) redirect("/login");
  const allowed = context.memberships.some((item) => item.workspaceId === workspaceId);
  if (!allowed) redirect("/");
  const cookieStore = await cookies();
  cookieStore.set(WORKSPACE_COOKIE, workspaceId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect("/");
}
