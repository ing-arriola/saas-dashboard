/** Stable ids for the seeded demo workspace so resets can restore canonical rows. */
export const DEMO_USER_ID = "11111111-1111-4111-8111-111111111111";
export const DEMO_ADMIN_ID = "22222222-2222-4222-8222-222222222222";
export const DEMO_MEMBER_ID = "33333333-3333-4333-8333-333333333333";
export const DEMO_WORKSPACE_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

export const DEMO_USER_EMAIL = "demo@northstar.dev";

export function demoId(prefix: "c1000000" | "d1000000" | "e1000000", n: number) {
  return `${prefix}-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;
}
