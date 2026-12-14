"use client";

import { useActionState, useState } from "react";
import { toast } from "sonner";

import {
  createInviteAction,
  removeMemberAction,
  updateMemberRoleAction,
  updateProfileAction,
  updateWorkspaceAction,
} from "@/actions/settings";
import { deleteWorkspaceAction } from "@/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProfileForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState(updateProfileAction, null);
  return (
    <form action={action} className="grid max-w-md gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="profile-name">Your name</Label>
        <Input id="profile-name" name="name" defaultValue={name} required />
      </div>
      <FormNote state={state} />
      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}

export function WorkspaceForm({ name, disabled }: { name: string; disabled?: boolean }) {
  const [state, action, pending] = useActionState(updateWorkspaceAction, null);
  return (
    <form action={action} className="grid max-w-md gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="workspace-name">Workspace name</Label>
        <Input id="workspace-name" name="name" defaultValue={name} disabled={disabled} required />
      </div>
      <FormNote state={state} />
      <Button type="submit" disabled={pending || disabled} className="w-fit">
        {pending ? "Saving…" : "Save workspace"}
      </Button>
    </form>
  );
}

export function InviteForm({ disabled }: { disabled?: boolean }) {
  const [state, action, pending] = useActionState(createInviteAction, null);
  const url = state?.ok ? state.inviteUrl : undefined;
  return (
    <form action={action} className="grid max-w-md gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="invite-role">Role</Label>
        <select
          id="invite-role"
          name="role"
          defaultValue="member"
          disabled={disabled}
          className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm"
        >
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="invite-email">Email (optional)</Label>
        <Input id="invite-email" name="email" type="email" placeholder="teammate@company.com" disabled={disabled} />
      </div>
      <FormNote state={state} />
      {url ? (
        <div className="flex items-center gap-2">
          <Input readOnly value={url} aria-label="Invite link" />
          <Button
            type="button"
            variant="outline"
            onClick={async () => {
              const absolute = new URL(url, window.location.origin).toString();
              await navigator.clipboard.writeText(absolute);
              toast.success("Invite link copied");
            }}
          >
            Copy
          </Button>
        </div>
      ) : null}
      <Button type="submit" disabled={pending || disabled} className="w-fit">
        {pending ? "Creating…" : "Create invite link"}
      </Button>
    </form>
  );
}

export function MemberActions({
  membershipId,
  role,
  canManage,
}: {
  membershipId: string;
  role: "admin" | "member";
  canManage: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  if (!canManage) return null;
  return (
    <div className="flex items-center justify-end gap-2">
      <select
        aria-label="Change role"
        defaultValue={role}
        className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm"
        onChange={async (event) => {
          const result = await updateMemberRoleAction({
            membershipId,
            role: event.target.value,
          });
          setError(result.ok ? null : result.error);
        }}
      >
        <option value="member">Member</option>
        <option value="admin">Admin</option>
      </select>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={async () => {
          const result = await removeMemberAction({ membershipId });
          setError(result.ok ? null : result.error);
        }}
      >
        Remove
      </Button>
      {error ? <span className="text-xs text-destructive">{error}</span> : null}
    </div>
  );
}

export function DeleteWorkspaceForm({ name }: { name: string }) {
  return (
    <form action={deleteWorkspaceAction} className="grid max-w-md gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="confirmation">Type {name} to confirm</Label>
        <Input id="confirmation" name="confirmation" autoComplete="off" />
      </div>
      <Button type="submit" variant="destructive" className="w-fit">
        Delete workspace
      </Button>
    </form>
  );
}

function FormNote({
  state,
}: {
  state: { ok: true; message?: string } | { ok: false; error: string } | null;
}) {
  if (!state) return null;
  return (
    <p className={state.ok ? "text-sm text-muted-foreground" : "text-sm text-destructive"}>
      {state.ok ? state.message : state.error}
    </p>
  );
}
