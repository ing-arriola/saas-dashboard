"use client";

import { useActionState, useState } from "react";

import { createTicketAction, deleteTicketAction, updateTicketStatusAction } from "@/actions/tickets";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const priorities = ["low", "medium", "high", "urgent"] as const;
const statuses = ["open", "in_progress", "resolved", "closed"] as const;

export function NewTicketDialog({
  customers,
}: {
  customers: { id: string; company: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(
    async (previous: Awaited<ReturnType<typeof createTicketAction>> | null, formData: FormData) => {
      const result = await createTicketAction(previous, formData);
      if (result.ok) setOpen(false);
      return result;
    },
    null,
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>New ticket</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New ticket</DialogTitle>
          <DialogDescription>Track a billing or account request for a customer.</DialogDescription>
        </DialogHeader>
        <form action={action} className="grid gap-3">
          <Field name="title" label="Title" error={state && !state.ok ? state.fieldErrors?.title : undefined} />
          <div className="grid gap-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" placeholder="What needs to happen?" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NativeField label="Priority" name="priority" defaultValue="medium" options={priorities} />
            <NativeField label="Status" name="status" defaultValue="open" options={statuses} />
          </div>
          <NativeField
            label="Customer"
            name="customerId"
            defaultValue=""
            options={customers.map((customer) => customer.id)}
            labels={Object.fromEntries(customers.map((customer) => [customer.id, customer.company]))}
            allowEmpty
          />
          {state && !state.ok ? <p className="text-sm text-destructive">{state.error}</p> : null}
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Create ticket"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function TicketStatusSelect({ id, status }: { id: string; status: string }) {
  return (
    <Select
      value={status}
      onValueChange={async (value) => {
        if (!value) return;
        await updateTicketStatusAction({ id, status: value });
      }}
    >
      <SelectTrigger className="w-36" aria-label="Ticket status">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {statuses.map((item) => (
          <SelectItem key={item} value={item}>
            {item.replaceAll("_", " ")}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function DeleteTicketButton({ id, testId = false }: { id: string; testId?: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="text-right">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        data-testid={testId ? "delete-ticket" : undefined}
        disabled={pending}
        onClick={async () => {
          setPending(true);
          const result = await deleteTicketAction({ id });
          setError(result.ok ? null : result.error);
          setPending(false);
        }}
      >
        Delete
      </Button>
      {error ? (
        <p className="max-w-48 text-xs text-destructive" data-testid="delete-ticket-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Field({ name, label, error }: { name: string; label: string; error?: string[] }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} required />
      {error?.[0] ? <p className="text-xs text-destructive">{error[0]}</p> : null}
    </div>
  );
}

function NativeField({
  label,
  name,
  defaultValue,
  options,
  labels,
  allowEmpty,
}: {
  label: string;
  name: string;
  defaultValue: string;
  options: readonly string[];
  labels?: Record<string, string>;
  allowEmpty?: boolean;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <select
        id={name}
        name={name}
        defaultValue={defaultValue}
        className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm capitalize"
      >
        {allowEmpty ? <option value="">None</option> : null}
        {options.map((option) => (
          <option key={option} value={option}>
            {labels?.[option] ?? option.replaceAll("_", " ")}
          </option>
        ))}
      </select>
    </div>
  );
}
