import {
  DeleteWorkspaceForm,
  InviteForm,
  MemberActions,
  ProfileForm,
  WorkspaceForm,
} from "@/components/settings-forms";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { listMembers } from "@/db/queries";
import { initials } from "@/lib/format";
import { canManageMember, hasPermission, isDemoBlocked } from "@/lib/rbac";
import { requireWorkspace } from "@/lib/session";

export const metadata = { title: "Settings" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const context = await requireWorkspace();
  const params = await searchParams;
  const members = await listMembers(context.workspace.id);
  const canInvite =
    hasPermission(context.role, "members.invite") &&
    !isDemoBlocked(context.workspace.isDemo, "members.invite");
  const canRename =
    hasPermission(context.role, "workspace.update") &&
    !isDemoBlocked(context.workspace.isDemo, "workspace.update");
  const canDelete =
    hasPermission(context.role, "workspace.delete") &&
    !isDemoBlocked(context.workspace.isDemo, "workspace.delete");

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Settings"
        description="Profile, workspace, and who can administer Helio or your own organization."
      />
      {params.error ? (
        <p className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {params.error}
        </p>
      ) : null}
      <section className="border-b border-border py-6">
        <h2 className="text-sm font-medium">Profile</h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">{context.user.email}</p>
        <ProfileForm name={context.user.name} />
      </section>
      <section className="border-b border-border py-6">
        <h2 className="text-sm font-medium">Workspace</h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">
          {context.workspace.plan} plan · you are {context.role}
          {context.workspace.isDemo ? " · demo edits to the name are locked" : ""}
        </p>
        <WorkspaceForm name={context.workspace.name} disabled={!canRename} />
      </section>
      <section className="border-b border-border py-6">
        <h2 className="text-sm font-medium">Members</h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">
          Owners manage every role except transferring ownership. Admins invite people and manage members.
        </p>
        <ul className="divide-y divide-border rounded-xl ring-1 ring-foreground/10">
          {members.map((member) => (
            <li key={member.membershipId} className="flex items-center gap-3 px-3 py-3">
              <Avatar>
                {member.image ? <AvatarImage src={member.image} alt="" /> : null}
                <AvatarFallback>{initials(member.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{member.name}</p>
                <p className="truncate text-xs text-muted-foreground">{member.email}</p>
              </div>
              {member.role === "owner" || !canManageMember(context.role, member.role) ? (
                <StatusBadge value={member.role} />
              ) : (
                <MemberActions
                  membershipId={member.membershipId}
                  role={member.role === "admin" ? "admin" : "member"}
                  canManage
                />
              )}
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <h3 className="mb-3 text-sm font-medium">Invite by link</h3>
          <InviteForm disabled={!canInvite} />
          {!canInvite ? (
            <p className="mt-2 text-xs text-muted-foreground">
              {context.workspace.isDemo
                ? "Invites are disabled in the demo workspace."
                : "You need to be an admin to invite people."}
            </p>
          ) : null}
        </div>
      </section>
      <section className="py-6">
        <h2 className="text-sm font-medium text-destructive">Danger zone</h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">
          Deleting a workspace removes its customers, tickets, and audit log.
        </p>
        {canDelete ? (
          <DeleteWorkspaceForm name={context.workspace.name} />
        ) : (
          <p className="text-sm text-muted-foreground">
            {context.workspace.isDemo
              ? "The demo workspace cannot be deleted."
              : "Only the owner can delete this workspace."}
          </p>
        )}
      </section>
    </div>
  );
}
