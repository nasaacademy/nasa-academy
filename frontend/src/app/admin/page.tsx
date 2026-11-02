"use client";

import Link from "next/link";
import { Eye, EyeOff, GraduationCap, Hourglass, TrendingUp, Wallet, type LucideIcon } from "lucide-react";
import { useData } from "@/components/data-provider";
import { ChartCard, Donut, STATUS_COLORS, Swatch, TipRow, TRACK, Waterfall } from "@/components/charts";
import { Button, Money, PageHeader } from "@/components/ui";
import { monthlyFinance } from "@/lib/finance";
import { currentMonth, monthLabel } from "@/lib/format";
import type { PaymentStatus } from "@/lib/types";

const STATUSES: [PaymentStatus, string][] = [
  ["paid", "Paid"],
  ["partial", "Partial"],
  ["unpaid", "Unpaid"],
  ["overdue", "Overdue"],
];

const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

// Brand colors: blue = money in, red = money out.
const MONEY_IN = "#08539e";
const MONEY_OUT = "#f63d23";

// Depends on today's date, so render only in the browser once data is in.
export default function OverviewPage() {
  const { loading } = useData();
  return loading ? null : <Overview />;
}

function Overview() {
  const data = useData();
  const { students, groups, mentors, showMoney, toggleMoney } = data;
  const f = monthlyFinance(data);
  const count = (status: PaymentStatus) => students.filter((s) => s.payment_status === status).length;
  const paid = count("paid");
  const owing = students.length - paid;


  return (
    <>
      <PageHeader title="Overview" subtitle={monthLabel(currentMonth())}>
        <Button onClick={toggleMoney}>
          {showMoney ? <EyeOff size={15} /> : <Eye size={15} />}
          {showMoney ? "Hide earnings" : "Show earnings"}
        </Button>
      </PageHeader>

      {/* KPI cards */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          label="Collected"
          icon={Wallet}
          tint={["#dcfae6", "#067647"]}
          href="/admin/students?status=paid"
          value={<Money value={f.collected} compact />}
          foot={
            <>
              <Meter value={pct(f.collected, f.expected)} color={STATUS_COLORS.paid} />
              <span>
                {pct(f.collected, f.expected)}% of <Money value={f.expected} compact />
              </span>
            </>
          }
        />
        <Kpi
          label="Outstanding"
          icon={Hourglass}
          tint={["#fee4e2", "#b42318"]}
          href="/admin/students?status=due"
          value={<Money value={f.outstanding} compact />}
          foot={
            <>
              <Meter value={pct(owing, students.length)} color={STATUS_COLORS.unpaid} />
              <span>{owing} students still owe</span>
            </>
          }
        />
        <Kpi
          label="Students"
          icon={GraduationCap}
          tint={["#e3edf8", MONEY_IN]}
          href="/admin/students"
          value={students.length}
          foot={
            <span>
              {groups.length} groups · {mentors.length} mentors
            </span>
          }
        />
        <Kpi
          label="Net"
          icon={TrendingUp}
          tint={["#ebe9fe", "#5925dc"]}
          href="/admin/expenses"
          value={<Money value={f.net} compact />}
          foot={
            <span>
              Payroll <Money value={f.payroll} compact /> · Expenses <Money value={f.expenses} compact />
            </span>
          }
        />
      </section>

      {/* Charts */}
      <section className="mt-3 grid gap-3 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-4"
          title="Payment status"
          subtitle={`${students.length} students this month`}
          href="/admin/students?status=due"
        >
          <div className="flex flex-1 flex-col items-center justify-center">
            <Donut
              size={180}
              center={`${pct(paid, students.length)}%`}
              centerLabel="paid"
              slices={STATUSES.map(([status, label]) => ({
                key: status,
                label,
                color: STATUS_COLORS[status],
                value: count(status),
                tip: <TipRow color={STATUS_COLORS[status]} label={label} value={`${count(status)} students`} />,
              }))}
            />
            <ul className="mt-6 grid w-full grid-cols-2 gap-x-6 gap-y-2.5">
              {STATUSES.map(([status, label]) => (
                <li key={status}>
                  <Link
                    href={status === "paid" ? "/admin/students?status=paid" : `/admin/students?q=${status}`}
                    className="flex items-center gap-2 text-[13px] hover:underline"
                  >
                    <Swatch color={STATUS_COLORS[status]} round />
                    <span className="text-muted">{label}</span>
                    <span className="ml-auto font-semibold tabular-nums">{count(status)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-8"
          title="Cash flow"
          subtitle={
            f.collected > 0
              ? `What's left of collected fees after payroll and expenses · ${pct(f.net, f.collected)}% margin`
              : "What's left of collected fees after payroll and expenses"
          }
          href="/admin/expenses"
          action={
            <div className="hidden items-center gap-3 text-xs text-muted sm:flex">
              <span className="flex items-center gap-1.5">
                <Swatch color={MONEY_IN} /> In
              </span>
              <span className="flex items-center gap-1.5">
                <Swatch color={MONEY_OUT} /> Out
              </span>
              <span className="flex items-center gap-1.5">
                <Swatch color={TRACK} /> Still to collect
              </span>
            </div>
          }
        >
          <div className="flex flex-1 flex-col justify-end">
            <Waterfall
              bars={[
                {
                  key: "collected",
                  label: "Collected",
                  from: 0,
                  to: f.collected,
                  ghost: f.expected,
                  color: MONEY_IN,
                  value: <Money value={f.collected} compact />,
                  tip: (
                    <>
                      <TipRow color={MONEY_IN} label="Collected" value={<Money value={f.collected} />} />
                      <TipRow color={TRACK} label="Still to collect" value={<Money value={f.outstanding} />} />
                      <TipRow label="Expected" value={<Money value={f.expected} />} />
                    </>
                  ),
                },
                {
                  key: "payroll",
                  label: "Mentor payroll",
                  from: f.collected,
                  to: f.collected - f.payroll,
                  color: MONEY_OUT,
                  value: <>−<Money value={f.payroll} compact /></>,
                  tip: <TipRow color={MONEY_OUT} label="Mentor payroll" value={<Money value={f.payroll} />} />,
                },
                {
                  key: "expenses",
                  label: "Expenses",
                  from: f.collected - f.payroll,
                  to: f.net,
                  color: MONEY_OUT,
                  value: <>−<Money value={f.expenses} compact /></>,
                  tip: <TipRow color={MONEY_OUT} label="Expenses" value={<Money value={f.expenses} />} />,
                },
                {
                  key: "net",
                  label: "Net",
                  from: 0,
                  to: f.net,
                  color: f.net >= 0 ? MONEY_IN : MONEY_OUT,
                  value: <Money value={f.net} compact />,
                  tip: (
                    <TipRow
                      color={f.net >= 0 ? MONEY_IN : MONEY_OUT}
                      label={f.net >= 0 ? "Profit" : "Loss"}
                      value={<Money value={f.net} />}
                    />
                  ),
                },
              ]}
            />
          </div>
        </ChartCard>
      </section>
    </>
  );
}

function Kpi({
  label,
  icon: Icon,
  tint: [bg, fg],
  href,
  value,
  foot,
}: {
  label: string;
  icon: LucideIcon;
  tint: [string, string];
  href: string;
  value: React.ReactNode;
  foot: React.ReactNode;
}) {
  return (
    <Link href={href} className="flex flex-col rounded-3xl border border-line bg-white p-5 hover:border-faint">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-medium text-muted">{label}</p>
        <span className="inline-flex size-9 items-center justify-center rounded-full" style={{ background: bg, color: fg }}>
          <Icon size={17} strokeWidth={2} />
        </span>
      </div>
      <p className="mt-3 truncate text-[30px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{value}</p>
      <div className="mt-auto flex flex-col gap-2 pt-4 text-xs text-muted">{foot}</div>
    </Link>
  );
}

function Meter({ value, color }: { value: number; color: string }) {
  return (
    <span className="block h-1.5 overflow-hidden rounded-full" style={{ background: TRACK }}>
      <span className="block h-full rounded-full" style={{ width: `${value}%`, background: color }} />
    </span>
  );
}
