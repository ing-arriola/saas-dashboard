"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatMoney, formatMonth, formatNumber } from "@/lib/format";

export type ChartPoint = {
  month: string;
  mrrCents: number;
  activeUsers: number;
  churnedCustomers: number;
  activeCustomers: number;
};

function axis(value: string) {
  return formatMonth(value);
}

export function RevenueCharts({ data }: { data: ChartPoint[] }) {
  const mrr = data.map((point) => ({
    ...point,
    mrr: Math.round(point.mrrCents / 100),
  }));

  return (
    <div className="grid gap-4 xl:grid-cols-5">
      <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10 xl:col-span-3">
        <div className="mb-4">
          <h2 className="text-sm font-medium">Monthly recurring revenue</h2>
          <p className="text-xs text-muted-foreground">Trailing twelve months</p>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={mrr} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="month" tickFormatter={axis} tickLine={false} axisLine={false} fontSize={12} />
              <YAxis
                tickFormatter={(value: number) => `$${Math.round(value / 1000)}k`}
                tickLine={false}
                axisLine={false}
                fontSize={12}
                width={48}
              />
              <Tooltip
                formatter={(value) => formatMoney(Number(value) * 100)}
                labelFormatter={(label) => formatMonth(String(label))}
              />
              <Area
                type="monotone"
                dataKey="mrr"
                stroke="var(--brand)"
                fill="var(--brand)"
                fillOpacity={0.16}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="grid gap-4 xl:col-span-2">
        <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
          <h2 className="mb-3 text-sm font-medium">Active users</h2>
          <div className="h-28">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis dataKey="month" tickFormatter={axis} tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip
                  formatter={(value) => formatNumber(Number(value))}
                  labelFormatter={(label) => formatMonth(String(label))}
                />
                <Bar dataKey="activeUsers" fill="var(--brand)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
          <h2 className="mb-3 text-sm font-medium">Customers churned</h2>
          <div className="h-28">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <XAxis dataKey="month" tickFormatter={axis} tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip
                  formatter={(value) => formatNumber(Number(value))}
                  labelFormatter={(label) => formatMonth(String(label))}
                />
                <Line
                  type="monotone"
                  dataKey="churnedCustomers"
                  stroke="var(--foreground)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
