import { describe, expect, it } from "vitest";

import {
  canAssignRole,
  canManageMember,
  hasPermission,
  isDemoBlocked,
} from "@/lib/rbac";

describe("roles", () => {
  it("lets members read and create tickets but not invite", () => {
    expect(hasPermission("member", "tickets.create")).toBe(true);
    expect(hasPermission("member", "customers.read")).toBe(true);
    expect(hasPermission("member", "members.invite")).toBe(false);
    expect(hasPermission("member", "tickets.delete")).toBe(false);
  });

  it("lets admins invite and owners delete a workspace", () => {
    expect(hasPermission("admin", "members.invite")).toBe(true);
    expect(hasPermission("admin", "workspace.delete")).toBe(false);
    expect(hasPermission("owner", "workspace.delete")).toBe(true);
  });

  it("blocks destructive demo permissions", () => {
    expect(isDemoBlocked(true, "tickets.delete")).toBe(true);
    expect(isDemoBlocked(true, "customers.write")).toBe(true);
    expect(isDemoBlocked(true, "tickets.update")).toBe(false);
    expect(isDemoBlocked(false, "tickets.delete")).toBe(false);
  });

  it("keeps the owner role off invites and member edits", () => {
    expect(canAssignRole("admin", "member")).toBe(true);
    expect(canAssignRole("admin", "owner")).toBe(false);
    expect(canAssignRole("member", "member")).toBe(false);
    expect(canManageMember("admin", "member")).toBe(true);
    expect(canManageMember("admin", "admin")).toBe(false);
    expect(canManageMember("owner", "admin")).toBe(true);
    expect(canManageMember("owner", "owner")).toBe(false);
  });
});
