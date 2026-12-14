import Link from "next/link";

import { RevenueCharts } from "@/components/charts";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listActivity, listCustomerMetrics, listSnapshots, listTickets } from "@/db/queries";
import { formatDateTime, formatMoney, formatNumber, formatPercent } from "@/lib/format";
import { buildDashboard } from "@/lib/metrics";
import { requireWorkspace } from "@/lib/session";

export const metadata = { title: "Overview" };

export default async function OverviewPage() {
  const context = await requireWorkspace();
  const [customerRows, snapshots, tickets, activity] = await Promise.all([
    listCustomerMetrics(context.workspace.id),
    listSnapshots(context.workspace.id),
    listTickets(context.workspace.id),
    listActivity(context.workspace.id),
  ]);
  const dashboard = buildDashboard(
    customerRows,
    snapshots.map((snapshot) => ({
      month: snapshot.month.toISOString().slice(0, 7),
      mrrCents: snapshot.mrrCents,
      activeCustomers: snapshot.activeCustomers,
      activeUsers: snapshot.activeUsers,
      churnedCustomers: snapshot.churnedCustomers,
      newCustomers: snapshot.newCustomers,
    })),
  );

  return (
    <div>
      <PageHeader
        eyebrow={context.workspace.name}
        title="Overview"
        description="Monthly revenue, retention, and the tickets sitting behind the book."
      />
      {dashboard.isEmpty ? (
        <EmptyState
          title="No revenue yet"
          description="Add customers to see MRR, or invite a teammate from settings. The Helio demo is available from the sign-in page."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi
              testId="kpi-mrr"
              label="MRR"
              value={formatMoney(dashboard.mrrCents)}
              hint={
                dashboard.mrrGrowth === null
                  ? "Current book"
                  : `${dashboard.mrrGrowth >= 0 ? "+" : ""}${formatPercent(dashboard.mrrGrowth)} vs last month`
              }
            />
            <Kpi
              testId="kpi-churn"
              label="Logo churn"
              value={dashboard.churnRate === null ? "—" : formatPercent(dashboard.churnRate)}
              hint="Churned ÷ (active + churned) this month"
            />
            <Kpi
              testId="kpi-customers"
              label="Active customers"
              value={formatNumber(dashboard.activeCustomers)}
              hint={`${formatNumber(dashboard.newCustomers)} new this month`}
            />
            <Kpi
              testId="kpi-users"
              label="Active users"
              value={formatNumber(dashboard.activeUsers)}
              hint="Seats on accounts that are not canceled"
            />
          </div>
          <div className="mt-4">
            <RevenueCharts data={dashboard.series} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent tickets</CardTitle>
                <CardDescription>Newest updates in this workspace.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                {tickets.slice(0, 5).map((ticket) => (
                  <Link key={ticket.id} href="/tickets" className="flex items-start justify-between gap-3">
                    <span className="text-sm">{ticket.title}</span>
                    <StatusBadge value={ticket.status} />
                  </Link>
                ))}
                {tickets.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No tickets yet.</p>
                ) : null}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Activity</CardTitle>
                <CardDescription>Who changed what.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                {activity.slice(0, 5).map((event) => (
                  <div key={event.id} className="flex items-start justify-between gap-3">
                    <p className="text-sm">{event.summary}</p>
                    <p className="shrink-0 text-xs text-muted-foreground">{formatDateTime(event.createdAt)}</p>
                  </div>
                ))}
                {activity.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No activity yet.</p>
                ) : null}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

function Kpi({
  label,
  value,
  hint,
  testId,
}: {
  label: string;
  value: string;
  hint: string;
  testId: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums" data-testid={testId}>
          {value}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}
