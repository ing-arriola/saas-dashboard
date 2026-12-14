const CUSTOMER_STATUSES = ["active", "trialing", "past_due", "canceled"] as const;
const PLANS = ["starter", "growth", "scale"] as const;

export type CustomerStatusFilter = (typeof CUSTOMER_STATUSES)[number] | "all";
export type PlanFilter = (typeof PLANS)[number] | "all";

export function sanitizeSearch(input: string) {
  return input.trim().replace(/[%_\\]/g, "").slice(0, 80);
}

export function parseCustomerQuery(input: {
  q?: string;
  status?: string;
  plan?: string;
  page?: string;
}) {
  const status = CUSTOMER_STATUSES.find((value) => value === input.status) ?? "all";
  const plan = PLANS.find((value) => value === input.plan) ?? "all";
  return {
    q: sanitizeSearch(input.q ?? ""),
    status: status as CustomerStatusFilter,
    plan: plan as PlanFilter,
    page: Number.isInteger(Number(input.page)) && Number(input.page) >= 1 ? Number(input.page) : 1,
  };
}
