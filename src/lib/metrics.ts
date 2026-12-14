export type CustomerMetric = {
  status: "active" | "trialing" | "past_due" | "canceled";
  mrrCents: number;
  seats: number;
};

export type SnapshotMetric = {
  month: string;
  mrrCents: number;
  activeCustomers: number;
  activeUsers: number;
  churnedCustomers: number;
  newCustomers: number;
};

export function liveBook(customers: CustomerMetric[]) {
  const paying = customers.filter(
    (customer) => customer.status === "active" || customer.status === "past_due",
  );
  return {
    mrrCents: paying.reduce((sum, customer) => sum + customer.mrrCents, 0),
    activeCustomers: paying.length,
    activeUsers: customers
      .filter((customer) => customer.status !== "canceled")
      .reduce((sum, customer) => sum + customer.seats, 0),
  };
}

export function buildDashboard(customers: CustomerMetric[], snapshots: SnapshotMetric[]) {
  const live = liveBook(customers);
  const series = [...snapshots].sort((a, b) => a.month.localeCompare(b.month));
  const latest = series.at(-1);
  const previous = series.at(-2);
  const mrrCents = latest?.mrrCents ?? live.mrrCents;
  const mrrGrowth =
    previous && previous.mrrCents !== 0
      ? (mrrCents - previous.mrrCents) / previous.mrrCents
      : null;
  const churnBase = latest ? latest.activeCustomers + latest.churnedCustomers : 0;
  const churnRate = latest && churnBase > 0 ? latest.churnedCustomers / churnBase : null;
  const chart =
    series.length > 0
      ? series
      : [
          {
            month: new Date().toISOString().slice(0, 7),
            mrrCents: live.mrrCents,
            activeCustomers: live.activeCustomers,
            activeUsers: live.activeUsers,
            churnedCustomers: 0,
            newCustomers: customers.filter((customer) => customer.status === "trialing").length,
          },
        ];

  return {
    mrrCents,
    activeCustomers: latest?.activeCustomers ?? live.activeCustomers,
    activeUsers: latest?.activeUsers ?? live.activeUsers,
    mrrGrowth,
    churnRate,
    newCustomers: latest?.newCustomers ?? 0,
    series: chart,
    hasHistory: series.length > 1,
    isEmpty: customers.length === 0 && series.length === 0,
  };
}
