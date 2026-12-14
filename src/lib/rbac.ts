export const ROLES = ["owner", "admin", "member"] as const;
export type Role = (typeof ROLES)[number];

const RANK: Record<Role, number> = { member: 1, admin: 2, owner: 3 };

export const PERMISSIONS = {
  "analytics.read": "member",
  "customers.read": "member",
  "customers.write": "admin",
  "tickets.read": "member",
  "tickets.create": "member",
  "tickets.update": "member",
  "tickets.delete": "admin",
  "activity.read": "member",
  "members.read": "member",
  "members.invite": "admin",
  "members.manage": "admin",
  "workspace.update": "admin",
  "workspace.delete": "owner",
  "profile.update": "member",
  "demo.reset": "member",
} as const;

export type Permission = keyof typeof PERMISSIONS;

/** Mutations the shared demo workspace refuses, so recruiters cannot wipe the seed. */
export const DEMO_BLOCKED: ReadonlySet<Permission> = new Set([
  "customers.write",
  "tickets.delete",
  "members.invite",
  "members.manage",
  "workspace.update",
  "workspace.delete",
]);

export const DEMO_LOCK_MESSAGE =
  "The demo workspace is protected from destructive edits. Sign in with GitHub to use your own workspace. Demo data also resets the next time someone opens the demo.";

export function hasPermission(role: Role, permission: Permission) {
  return RANK[role] >= RANK[PERMISSIONS[permission]];
}

export function isDemoBlocked(isDemo: boolean, permission: Permission) {
  return isDemo && DEMO_BLOCKED.has(permission);
}

export function canAssignRole(actor: Role, role: Role) {
  return role !== "owner" && hasPermission(actor, "members.invite");
}

/** Admins can change members. Owners can change admins and members. Nobody edits the owner row here. */
export function canManageMember(actor: Role, target: Role) {
  if (target === "owner") return false;
  if (actor === "owner") return true;
  return actor === "admin" && target === "member";
}
