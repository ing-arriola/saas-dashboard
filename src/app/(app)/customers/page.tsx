import Link from "next/link";

import { NewCustomerDialog } from "@/components/customer-form";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listCustomers } from "@/db/queries";
import { formatDate, formatMoney } from "@/lib/format";
import { PAGE_SIZE, pageWindow } from "@/lib/pagination";
import { isDemoBlocked, hasPermission } from "@/lib/rbac";
import { parseCustomerQuery } from "@/lib/search";
import { requireWorkspace } from "@/lib/session";

export const metadata = { title: "Customers" };

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; plan?: string; page?: string }>;
}) {
  const context = await requireWorkspace();
  const query = parseCustomerQuery(await searchParams);
  const result = await listCustomers({
    workspaceId: context.workspace.id,
    q: query.q,
    status: query.status,
    plan: query.plan,
    page: query.page,
    pageSize: PAGE_SIZE,
  });
  const pages = pageWindow(query.page, result.total);
  const canWrite =
    hasPermission(context.role, "customers.write") &&
    !isDemoBlocked(context.workspace.isDemo, "customers.write");

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Accounts billed by this workspace. Search, filter, and page through the book."
        actions={canWrite ? <NewCustomerDialog /> : null}
      />
      <form className="mb-4 flex flex-col gap-2 sm:flex-row" action="/customers">
        <Input
          name="q"
          defaultValue={query.q}
          placeholder="Search company, contact, or email"
          aria-label="Search customers"
          data-testid="customer-search"
          className="sm:max-w-sm"
        />
        <select
          name="status"
          defaultValue={query.status}
          aria-label="Status"
          className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="trialing">Trialing</option>
          <option value="past_due">Past due</option>
          <option value="canceled">Canceled</option>
        </select>
        <select
          name="plan"
          defaultValue={query.plan}
          aria-label="Plan"
          className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm"
        >
          <option value="all">All plans</option>
          <option value="starter">Starter</option>
          <option value="growth">Growth</option>
          <option value="scale">Scale</option>
        </select>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>
      {result.total === 0 ? (
        <EmptyState
          title={query.q || query.status !== "all" || query.plan !== "all" ? "No customers match" : "No customers yet"}
          description={
            query.q
              ? "Try a shorter search or clear the filters."
              : "Customers you add will show up here with plan, status, and MRR."
          }
        />
      ) : (
        <>
          <div className="rounded-xl bg-card ring-1 ring-foreground/10">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">MRR</TableHead>
                  <TableHead className="hidden md:table-cell">Country</TableHead>
                  <TableHead className="hidden md:table-cell">Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.rows.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <Link href={`/customers/${customer.id}`} className="font-medium hover:underline">
                        {customer.company}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {customer.name} · {customer.email}
                      </p>
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={customer.plan} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={customer.status} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{formatMoney(customer.mrrCents)}</TableCell>
                    <TableCell className="hidden md:table-cell">{customer.country}</TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">
                      {formatDate(customer.joinedAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
            <p>
              Showing {pages.from}–{pages.to} of {pages.total}
            </p>
            <div className="flex gap-2">
              <Link
                href={customerHref(query, Math.max(1, pages.page - 1))}
                aria-disabled={pages.page <= 1}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  pages.page <= 1 && "pointer-events-none opacity-50",
                )}
              >
                Previous
              </Link>
              <Link
                href={customerHref(query, pages.page + 1)}
                aria-disabled={pages.page >= pages.pages}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  pages.page >= pages.pages && "pointer-events-none opacity-50",
                )}
              >
                Next
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function customerHref(
  query: { q: string; status: string; plan: string },
  page: number,
) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.status !== "all") params.set("status", query.status);
  if (query.plan !== "all") params.set("plan", query.plan);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/customers?${qs}` : "/customers";
}
