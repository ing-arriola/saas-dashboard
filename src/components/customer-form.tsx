"use client";

import { useActionState, useState } from "react";

import { createCustomerAction, deleteCustomerAction } from "@/actions/customers";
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

export function NewCustomerDialog() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(
    async (previous: Awaited<ReturnType<typeof createCustomerAction>> | null, formData: FormData) => {
      const result = await createCustomerAction(previous, formData);
      if (result.ok) setOpen(false);
      return result;
    },
    null,
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>Add customer</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add customer</DialogTitle>
          <DialogDescription>A billed account in this workspace.</DialogDescription>
        </DialogHeader>
        <form action={action} className="grid gap-3">
          <Labeled name="company" label="Company" />
          <Labeled name="name" label="Contact" />
          <Labeled name="email" label="Email" type="email" />
          <div className="grid grid-cols-2 gap-3">
            <SelectField name="plan" label="Plan" options={["starter", "growth", "scale"]} />
            <SelectField name="status" label="Status" options={["active", "trialing", "past_due", "canceled"]} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Labeled name="mrr" label="MRR (USD)" type="number" defaultValue="49" />
            <Labeled name="seats" label="Seats" type="number" defaultValue="1" />
          </div>
          <Labeled name="country" label="Country" defaultValue="United States" />
          {state && !state.ok ? (
            <p className="text-sm text-destructive">
              {state.fieldErrors ? Object.values(state.fieldErrors)[0]?.[0] : state.error}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Save customer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteCustomerButton({ id }: { id: string }) {
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <Button
        type="button"
        variant="destructive"
        onClick={async () => {
          const result = await deleteCustomerAction({ id });
          if (!result.ok) setError(result.error);
        }}
      >
        Remove customer
      </Button>
      {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
    </div>
  );
}

function Labeled({
  name,
  label,
  type = "text",
  defaultValue,
}: {
  name: string;
  label: string;
  type?: string;
  defaultValue?: string;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} defaultValue={defaultValue} required />
    </div>
  );
}

function SelectField({ name, label, options }: { name: string; label: string; options: string[] }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <select
        id={name}
        name={name}
        defaultValue={options[0]}
        className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm capitalize"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option.replaceAll("_", " ")}
          </option>
        ))}
      </select>
    </div>
  );
}
