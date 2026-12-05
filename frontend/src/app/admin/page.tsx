"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useData } from "@/components/data-provider";
import { Card, Money, PageHeader, cx } from "@/components/ui";
import { monthlyFinance } from "@/lib/finance";
import { currentMonth, monthLabel } from "@/lib/format";
import { STATUS_COLORS, STATUS_LABELS } from "@/lib/status";
import type { PaymentStatus } from "@/lib/types";

const STATUSES: PaymentStatus[] = ["paid", "partial", "unpaid", "overdue"];

const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

// Depends on today's date, so render only in the browser once data is in.
export default function OverviewPage() {
  const { loading } = useData();
  return loading ? null : <Overview />;
}

function Overview() {
  const data = useData();
  const { students, groups, mentors } = data;
  const f = monthlyFinance(data);
  const count = (status: PaymentStatus) => students.filter((s) => s.payment_status === status).length;
  const owing = students.length - count("paid");

  return (
    <>
      <PageHeader title="Overview" subtitle={monthLabel(currentMonth())} />

      {/* Key figures */}
      <Card className="grid grid-cols-2 overflow-hidden lg:grid-cols-4">
        <Stat href="/admin/students?status=paid" label="Collected" value={<Money value={f.collected} compact />}>
          of <Money value={f.expected} compact /> expected
        </Stat>
        <Stat href="/admin/students?status=due" label="Outstanding" value={<Money value={f.outstanding} compact />}>
          {owing} {owing === 1 ? "student owes" : "students owe"}
        </Stat>
        <Stat href="/admin/students" label="Students" value={students.length}>
          {groups.length} groups · {mentors.length} mentors
        </Stat>
        <Stat
          href="/admin/expenses"
          label="Net"
          value={<Money value={f.net} compact />}
          negative={f.net < 0}
        >
          After payroll and expenses
        </Stat>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Payments */}
        <Card className="p-6">
          <CardHeader title="Payments" href="/admin/students?status=due" link="Who hasn't paid" />
          <p className="text-[15px] text-ink">
            <span className="text-2xl font-semibold tracking-[-0.02em] tabular-nums">{count("paid")}</span>
            <span className="text-muted"> of {students.length} students paid</span>
          </p>
          <div className="mt-4 flex h-2 gap-0.5 overflow-hidden rounded-full bg-surface" aria-hidden>
            {STATUSES.map((st) =>
              count(st) ? (
                <span key={st} style={{ flex: count(st), background: STATUS_COLORS[st] }} />
              ) : null,
            )}
          </div>
          <ul className="mt-5 divide-y divide-line">
            {STATUSES.map((st) => (
              <li key={st}>
                <Link
                  href={st === "paid" ? "/admin/students?status=paid" : `/admin/students?q=${st}`}
                  className="-mx-3 flex h-12 items-center gap-3 rounded-xl px-3 text-sm hover:bg-surface"
                >
                  <span className="size-2 rounded-full" style={{ background: STATUS_COLORS[st] }} />
                  <span className="flex-1 text-ink">
                    {STATUS_LABELS[st]}
                  </span>
                  <span className="w-12 text-right text-muted tabular-nums">{pct(count(st), students.length)}%</span>
                  <span className="w-10 text-right font-medium tabular-nums">{count(st)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        {/* Money this month */}
        <Card className="p-6">
          <CardHeader title="This month" href="/admin/expenses" link="Expenses" />
          <dl className="divide-y divide-line text-sm">
            <Line label="Collected from students" value={<Money value={f.collected} />} />
            <Line label="Mentor payroll" value={<>−<Money value={f.payroll} /></>} />
            <Line label="Expenses" value={<>−<Money value={f.expenses} /></>} />
            <div className="flex h-14 items-center justify-between">
              <dt className="font-medium text-ink">Net</dt>
              <dd className={cx("text-lg font-semibold tabular-nums", f.net < 0 && "text-danger")}>
                <Money value={f.net} />
              </dd>
            </div>
          </dl>
          <p className="mt-2 flex justify-between rounded-xl bg-surface px-4 py-3 text-sm">
            <span className="text-muted">Still to collect</span>
            <Money value={f.outstanding} className="font-medium" />
          </p>
        </Card>
      </div>
    </>
  );
}

function Stat({
  href,
  label,
  value,
  negative,
  children,
}: {
  href: string;
  label: string;
  value: React.ReactNode;
  negative?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      // 2×2 on small screens, one row of 4 on large: hairlines between cells only.
      className="flex min-w-0 flex-col gap-2 border-line p-6 hover:bg-surface [&:nth-child(n+3)]:border-t [&:nth-child(odd)]:border-r lg:[&:nth-child(n+3)]:border-t-0 lg:[&:not(:last-child)]:border-r"
    >
      <span className="text-sm text-muted">{label}</span>
      <span
        className={cx(
          "truncate text-[28px] leading-none font-semibold tracking-[-0.03em] tabular-nums",
          negative && "text-danger",
        )}
      >
        {value}
      </span>
      <span className="truncate text-[13px] text-muted">{children}</span>
    </Link>
  );
}

function CardHeader({ title, href, link }: { title: string; href: string; link: string }) {
  return (
    <header className="mb-5 flex items-center justify-between gap-3">
      <h2 className="text-base font-semibold tracking-[-0.01em]">{title}</h2>
      <Link
        href={href}
        className="-mr-3 inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm text-muted hover:bg-surface hover:text-ink"
      >
        {link} <ArrowRight size={15} />
      </Link>
    </header>
  );
}

function Line({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex h-12 items-center justify-between">
      <dt className="text-muted">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
