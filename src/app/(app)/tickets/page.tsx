import { NewTicketDialog, DeleteTicketButton, TicketStatusSelect } from "@/components/ticket-form";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listCustomerNames, listTickets } from "@/db/queries";
import { formatDateTime } from "@/lib/format";
import { hasPermission } from "@/lib/rbac";
import { requireWorkspace } from "@/lib/session";

export const metadata = { title: "Tickets" };

export default async function TicketsPage() {
  const context = await requireWorkspace();
  const [tickets, customers] = await Promise.all([
    listTickets(context.workspace.id),
    listCustomerNames(context.workspace.id),
  ]);
  const canCreate = hasPermission(context.role, "tickets.create");
  const canDelete = hasPermission(context.role, "tickets.delete");
  const canUpdate = hasPermission(context.role, "tickets.update");

  return (
    <div>
      <PageHeader
        title="Tickets"
        description="Billing and account work. Creating and updating is allowed in the demo. Deleting is not."
        actions={canCreate ? <NewTicketDialog customers={customers} /> : null}
      />
      {tickets.length === 0 ? (
        <EmptyState
          title="No tickets"
          description="Open a ticket when a customer needs a billing change, export, or rollout."
        />
      ) : (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket</TableHead>
                <TableHead className="hidden md:table-cell">Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden lg:table-cell">Updated</TableHead>
                {canDelete ? <TableHead className="text-right"> </TableHead> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {tickets.map((ticket, index) => (
                <TableRow key={ticket.id}>
                  <TableCell>
                    <p className="font-medium" data-testid={index === 0 ? "ticket-title" : undefined}>
                      {ticket.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{ticket.company ?? "No customer"}</p>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <StatusBadge value={ticket.priority} />
                  </TableCell>
                  <TableCell>
                    {canUpdate ? (
                      <TicketStatusSelect id={ticket.id} status={ticket.status} />
                    ) : (
                      <StatusBadge value={ticket.status} />
                    )}
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">
                    {formatDateTime(ticket.updatedAt)}
                  </TableCell>
                  {canDelete ? (
                    <TableCell>
                      <DeleteTicketButton id={ticket.id} testId={index === 0} />
                    </TableCell>
                  ) : null}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {context.workspace.isDemo ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Demo deletes are rejected on the server, even for the workspace owner.
        </p>
      ) : null}
    </div>
  );
}
