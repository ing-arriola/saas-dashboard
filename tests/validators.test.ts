import { describe, expect, it } from "vitest";

import { formatMoney, formatPercent } from "@/lib/format";
import { pageWindow } from "@/lib/pagination";
import { parseCustomerQuery, sanitizeSearch } from "@/lib/search";
import { fieldErrors, ticketCreateSchema } from "@/lib/validators";

describe("customer query", () => {
  it("drops wildcard characters and unknown filters", () => {
    expect(sanitizeSearch("  Cobalt%_  ")).toBe("Cobalt");
    const query = parseCustomerQuery({
      q: "harbor",
      status: "nope",
      plan: "growth",
      page: "2",
    });
    expect(query).toEqual({ q: "harbor", status: "all", plan: "growth", page: 2 });
  });

  it("clamps pagination", () => {
    expect(pageWindow(9, 18, 8)).toEqual({
      page: 3,
      pages: 3,
      pageSize: 8,
      total: 18,
      from: 17,
      to: 18,
    });
    expect(pageWindow(1, 0, 8).from).toBe(0);
  });
});

describe("ticket validation", () => {
  it("rejects a short title and reports the field", () => {
    const parsed = ticketCreateSchema.safeParse({
      title: "No",
      description: "",
      priority: "low",
      status: "open",
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(fieldErrors(parsed.error).title?.[0]).toMatch(/3 characters/);
    }
  });

  it("accepts a ticket without a customer", () => {
    const parsed = ticketCreateSchema.safeParse({
      title: "Export invoices",
      description: "Need a CSV",
      priority: "high",
      status: "open",
      customerId: "",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.customerId).toBeUndefined();
  });
});

describe("formatting", () => {
  it("formats whole-dollar MRR and percents", () => {
    expect(formatMoney(3_381_700)).toBe("$33,817");
    expect(formatPercent(0.0625)).toBe("6.3%");
  });
});
