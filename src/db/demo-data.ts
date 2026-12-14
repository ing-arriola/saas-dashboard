import { demoId } from "./ids";

export type DemoPlan = "starter" | "growth" | "scale";
export type DemoStatus = "active" | "trialing" | "past_due" | "canceled";
export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high" | "urgent";

export type DemoCustomer = {
  id: string;
  company: string;
  name: string;
  email: string;
  plan: DemoPlan;
  status: DemoStatus;
  mrrCents: number;
  seats: number;
  country: string;
  joinedMonthsAgo: number;
};

export type DemoTicket = {
  id: string;
  company: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  daysAgo: number;
};

export type DemoActivity = {
  id: string;
  actor: "owner" | "admin" | "member";
  action: string;
  entityType: string;
  summary: string;
  daysAgo: number;
};

const customerSeed = [
  ["Northwind Goods", "Maya Chen", "maya@northwind.example", "growth", "active", 89000, 8, "United States", 14],
  ["Cobalt Health", "Priya Shah", "priya@cobalt-health.example", "scale", "active", 420000, 40, "United States", 20],
  ["Paperlane", "Owen Brooks", "owen@paperlane.example", "starter", "active", 4900, 2, "United Kingdom", 6],
  ["Harbor & Co", "Lena Ortiz", "lena@harborco.example", "growth", "active", 129000, 12, "United States", 11],
  ["Kindred Labs", "Jonas Weber", "jonas@kindredlabs.example", "scale", "active", 640000, 55, "Germany", 18],
  ["Sable Payments", "Amira Haddad", "amira@sablepay.example", "growth", "past_due", 79000, 9, "United States", 9],
  ["Orbit Freight", "Pieter Vos", "pieter@orbitfreight.example", "growth", "active", 149000, 15, "Netherlands", 13],
  ["Maple & Rye", "Claire Nguyen", "claire@mapleandrye.example", "starter", "trialing", 0, 3, "Canada", 1],
  ["Brightloop", "Elena Vasquez", "elena@brightloop.example", "scale", "active", 980000, 80, "United States", 22],
  ["Keel Analytics", "Tom Adler", "tom@keelanalytics.example", "growth", "active", 219000, 18, "United Kingdom", 8],
  ["Pinion Legal", "Grace Adeyemi", "grace@pinion.legal", "growth", "active", 159000, 11, "United States", 16],
  ["Lumen Schools", "Noah Patel", "noah@lumenschools.example", "starter", "canceled", 0, 4, "United States", 24],
  ["Arca Studio", "Freja Lind", "freja@arca.studio", "starter", "active", 9900, 2, "Sweden", 4],
  ["Driftwood", "Harper Quinn", "harper@driftwood.example", "growth", "active", 69000, 6, "Australia", 7],
  ["Nimbus Retail", "Sofia Rossi", "sofia@nimbusretail.example", "scale", "active", 310000, 28, "United States", 12],
  ["Copperline", "Ben Ito", "ben@copperline.example", "growth", "trialing", 0, 7, "United States", 0],
  ["Vesper Studio", "Camille Laurent", "camille@vesper.studio", "starter", "active", 14900, 3, "France", 5],
  ["Fieldnote", "Isaac Romero", "isaac@fieldnote.example", "growth", "active", 109000, 10, "United States", 10],
] as const;

export const DEMO_CUSTOMERS: DemoCustomer[] = customerSeed.map((row, index) => ({
  id: demoId("c1000000", index + 1),
  company: row[0],
  name: row[1],
  email: row[2],
  plan: row[3],
  status: row[4],
  mrrCents: row[5],
  seats: row[6],
  country: row[7],
  joinedMonthsAgo: row[8],
}));

export const DEMO_SERIES = [
  { mrrCents: 2140000, activeCustomers: 9, activeUsers: 168, churnedCustomers: 1, newCustomers: 2 },
  { mrrCents: 2265000, activeCustomers: 10, activeUsers: 182, churnedCustomers: 0, newCustomers: 1 },
  { mrrCents: 2410000, activeCustomers: 11, activeUsers: 198, churnedCustomers: 1, newCustomers: 2 },
  { mrrCents: 2388000, activeCustomers: 10, activeUsers: 191, churnedCustomers: 2, newCustomers: 1 },
  { mrrCents: 2524000, activeCustomers: 11, activeUsers: 208, churnedCustomers: 1, newCustomers: 2 },
  { mrrCents: 2680000, activeCustomers: 12, activeUsers: 228, churnedCustomers: 1, newCustomers: 2 },
  { mrrCents: 2815000, activeCustomers: 13, activeUsers: 246, churnedCustomers: 0, newCustomers: 1 },
  { mrrCents: 2742000, activeCustomers: 12, activeUsers: 237, churnedCustomers: 2, newCustomers: 1 },
  { mrrCents: 2968000, activeCustomers: 13, activeUsers: 260, churnedCustomers: 1, newCustomers: 2 },
  { mrrCents: 3124000, activeCustomers: 14, activeUsers: 280, churnedCustomers: 1, newCustomers: 2 },
  { mrrCents: 3249000, activeCustomers: 14, activeUsers: 296, churnedCustomers: 1, newCustomers: 1 },
  { mrrCents: 3381700, activeCustomers: 15, activeUsers: 309, churnedCustomers: 1, newCustomers: 2 },
] as const;

const ticketSeed = [
  ["Cobalt Health", "EU VAT invoice export returns a blank PDF", "Finance at Cobalt cannot download March VAT invoices. Repro is limited to DE and FR billing entities.", "open", "high", 2],
  ["Kindred Labs", "SSO rollout blocked on group mapping", "Okta groups are not mapping to Northstar roles. Kindred wants owner to stay manual.", "in_progress", "urgent", 1],
  ["Sable Payments", "Webhook retries timing out after 8s", "invoice.payment_failed deliveries are retried into a timeout. Sable's endpoint is slow but healthy.", "open", "high", 4],
  ["Northwind Goods", "Seat true-up for the April expansion", "They added 3 editors mid-cycle and want the invoice to land on the 1st, not today.", "resolved", "medium", 12],
  ["Maple & Rye", "Trial extension through the holiday", "Claire asked for 14 more days before the card is captured.", "open", "low", 3],
  ["Sable Payments", "Past-due dunning copy sounds harsh", "The day-7 email mentions suspension. They want a softer version for their finance alias.", "in_progress", "medium", 6],
  ["Harbor & Co", "Switch Harbor from monthly to annual", "Lena approved annual Growth if we credit the unused month.", "open", "medium", 5],
  ["Lumen Schools", "Export data for a canceled account", "Noah needs a CSV of invoices before the workspace is archived.", "closed", "low", 30],
  ["Brightloop", "Usage spike alert fired twice", "The 80-seat plan crossed the alert threshold and paged on-call two times in an hour.", "open", "high", 0],
  ["Paperlane", "Billing email change for accounts payable", "Move receipts from owen@ to ap@paperlane.example.", "resolved", "low", 9],
] as const;

export const DEMO_TICKETS: DemoTicket[] = ticketSeed.map((row, index) => ({
  id: demoId("d1000000", index + 1),
  company: row[0],
  title: row[1],
  description: row[2],
  status: row[3],
  priority: row[4],
  daysAgo: row[5],
}));

const activitySeed = [
  ["owner", "workspace.created", "workspace", "Avery opened the Helio workspace", 40],
  ["admin", "customer.updated", "customer", "Jordan marked Sable Payments past due", 9],
  ["member", "ticket.created", "ticket", "Sam opened “EU VAT invoice export returns a blank PDF”", 2],
  ["admin", "ticket.updated", "ticket", "Jordan moved SSO rollout to in progress", 1],
  ["owner", "members.invite", "invite", "Avery invited the finance alias as a member", 15],
  ["member", "ticket.created", "ticket", "Sam logged the Brightloop usage spike", 0],
  ["admin", "customer.updated", "customer", "Jordan started a trial for Copperline", 3],
  ["owner", "workspace.updated", "workspace", "Avery renamed the workspace to Helio", 28],
  ["member", "ticket.updated", "ticket", "Sam resolved the Paperlane billing email change", 9],
  ["admin", "members.invite", "invite", "Jordan accepted the invite and joined as admin", 20],
  ["owner", "ticket.updated", "ticket", "Avery closed the Lumen Schools export", 18],
  ["admin", "customer.updated", "customer", "Jordan recorded Harbor & Co's annual plan request", 5],
] as const;

export const DEMO_ACTIVITY: DemoActivity[] = activitySeed.map((row, index) => ({
  id: demoId("e1000000", index + 1),
  actor: row[0],
  action: row[1],
  entityType: row[2],
  summary: row[3],
  daysAgo: row[4],
}));

export function customerIdByCompany(company: string) {
  const customer = DEMO_CUSTOMERS.find((item) => item.company === company);
  if (!customer) throw new Error(`Unknown demo customer: ${company}`);
  return customer.id;
}
