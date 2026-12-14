import Link from "next/link";
import { notFound } from "next/navigation";

import { DeleteCustomerButton } from "@/components/customer-form";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { getCustomer, listCustomerTickets } from "@/db/queries";
import { formatDate, formatMoney } from "@/lib/format";
import { hasPermission, isDemoBlocked } from "@/lib/rbac";
import { requireWorkspace } from "@/lib/session";

export const metadata = { title: "Customer" };

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const context = await requireWorkspace();
  const { id } = await params;
  const customer = await getCustomer(context.workspace.id, id);
  if (!customer) notFound();
  const related = await listCustomerTickets(context.workspace.id, customer.id);
  const canWrite =
    hasPermission(context.role, "customers.write") &&
    !isDemoBlocked(context.workspace.isDemo, "customers.write");

  return (
    <div>
      <PageHeader
        eyebrow="Customer"
        title={customer.company}
        description={`${customer.name} · ${customer.email}`}
        actions={
          <Link href="/customers" className="text-sm text-muted-foreground hover:text-foreground">
            Back to customers
          </Link>
        }
      />
      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="MRR" value={formatMoney(customer.mrrCents)} />
        <Stat label="Seats" value={String(customer.seats)} />
        <Stat label="Plan" value={<StatusBadge value={customer.plan} />} />
        <Stat label="Status" value={<StatusBadge value={customer.status} />} />
      </div>
      <dl className="mt-6 grid max-w-xl gap-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Country</dt>
          <dd>{customer.country}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Joined</dt>
          <dd>{formatDate(customer.joinedAt)}</dd>
        </div>
      </dl>
      <h2 className="mt-8 text-sm font-medium">Tickets</h2>
      <ul className="mt-3 space-y-2">
        {related.map((ticket) => (
          <li key={ticket.id} className="flex items-center justify-between gap-3 text-sm">
            <Link href="/tickets" className="hover:underline">
              {ticket.title}
            </Link>
            <StatusBadge value={ticket.status} />
          </li>
        ))}
        {related.length === 0 ? <li className="text-sm text-muted-foreground">No tickets for this account.</li> : null}
      </ul>
      {canWrite ? (
        <div className="mt-8">
          <DeleteCustomerButton id={customer.id} />
        </div>
      ) : null}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-2 text-lg font-medium">{value}</div>
    </div>
  );
}
