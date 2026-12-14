import { describe, expect, it } from "vitest";

import { DEMO_CUSTOMERS, DEMO_SERIES } from "@/db/demo-data";
import { buildDashboard, liveBook } from "@/lib/metrics";

describe("dashboard metrics", () => {
  it("aligns the Helio seed book with the latest snapshot", () => {
    const live = liveBook(DEMO_CUSTOMERS);
    const latest = DEMO_SERIES[DEMO_SERIES.length - 1];
    expect(live.mrrCents).toBe(latest.mrrCents);
    expect(live.activeCustomers).toBe(latest.activeCustomers);
    expect(live.activeUsers).toBe(latest.activeUsers);
  });

  it("computes month-over-month growth and logo churn", () => {
    const dashboard = buildDashboard([], [
      {
        month: "2026-01",
        mrrCents: 10000,
        activeCustomers: 8,
        activeUsers: 20,
        churnedCustomers: 2,
        newCustomers: 1,
      },
      {
        month: "2026-02",
        mrrCents: 12500,
        activeCustomers: 10,
        activeUsers: 24,
        churnedCustomers: 1,
        newCustomers: 3,
      },
    ]);
    expect(dashboard.mrrCents).toBe(12500);
    expect(dashboard.mrrGrowth).toBeCloseTo(0.25);
    expect(dashboard.churnRate).toBeCloseTo(1 / 11);
    expect(dashboard.hasHistory).toBe(true);
  });

  it("falls back to the live customer book when there is no history", () => {
    const dashboard = buildDashboard(
      [
        { status: "active", mrrCents: 5000, seats: 4 },
        { status: "canceled", mrrCents: 0, seats: 9 },
        { status: "trialing", mrrCents: 0, seats: 2 },
      ],
      [],
    );
    expect(dashboard.mrrCents).toBe(5000);
    expect(dashboard.activeCustomers).toBe(1);
    expect(dashboard.activeUsers).toBe(6);
    expect(dashboard.mrrGrowth).toBeNull();
    expect(dashboard.churnRate).toBeNull();
    expect(dashboard.series).toHaveLength(1);
  });

  it("treats an empty workspace as empty", () => {
    expect(buildDashboard([], []).isEmpty).toBe(true);
  });
});
