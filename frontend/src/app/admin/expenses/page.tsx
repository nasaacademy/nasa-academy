"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Pencil, Plus, Repeat, Trash2 } from "lucide-react";
import { ChartCard, StackedColumns, Swatch, TipRow } from "@/components/charts";
import { useData } from "@/components/data-provider";
import { useEditor, useNewShortcut, useSubmit } from "@/components/hooks";
import {
  Button,
  Empty,
  Field,
  FilterSelect,
  FormError,
  IconButton,
  Input,
  Kbd,
  Modal,
  MoneyInput,
  Money,
  PageHeader,
  Textarea,
} from "@/components/ui";
import { expensesInMonth } from "@/lib/finance";
import { currentMonth, monthLabel } from "@/lib/format";
import type { Expense } from "@/lib/types";

const CATEGORIES = ["Rent", "Utilities", "Loans", "Taxes", "Marketing", "Supplies", "Salaries", "Other"];

// Fixed hue per category (brand blue + red first), in stacking order. Validated with the
// dataviz palette checker on #fff; "Other" is a deliberate neutral grey.
const CATEGORY_COLORS: Record<string, string> = {
  Rent: "#08539e",
  Utilities: "#f63d23",
  Loans: "#1baf7a",
  Taxes: "#eda100",
  Marketing: "#e87ba4",
  Supplies: "#008300",
  Salaries: "#6250d6",
  Other: "#8a8984",
};
const categoryOf = (e: Expense) => (e.category in CATEGORY_COLORS ? e.category : "Other");

const ordinal = (n: number) =>
  n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");

function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

// The month picker starts at today's date, so render only in the browser once data is in.
export default function ExpensesPage() {
  const { loading } = useData();
  return loading ? null : <Expenses />;
}

function Expenses() {
  const { expenses, remove } = useData();
  const [month, setMonth] = useState(currentMonth());
  const [category, setCategory] = useState("");
  const editor = useEditor<Expense>();
  useNewShortcut(editor.create);

  const rows = expensesInMonth(expenses, month).filter((x) => !category || x.expense.category === category);
  const total = rows.reduce((s, x) => s + x.expense.amount, 0);
  const byCategory = Object.entries(
    rows.reduce<Record<string, number>>((acc, { expense: e }) => {
      acc[categoryOf(e)] = (acc[categoryOf(e)] ?? 0) + e.amount;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  // Six months ending at the one being viewed, split by category.
  const trend = [-5, -4, -3, -2, -1, 0].map((delta) => {
    const m = shiftMonth(month, delta);
    const sums = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
    for (const { expense: e } of expensesInMonth(expenses, m)) {
      if (!category || e.category === category) sums[categoryOf(e)] += e.amount;
    }
    return { month: m, sums, total: Object.values(sums).reduce((a, b) => a + b, 0) };
  });
  const shownCategories = CATEGORIES.filter((c) => trend.some((t) => t.sums[c] > 0));

  return (
    <>
      <PageHeader title="Expenses" subtitle="Rent, bills and everything else the center spends.">
        <div className="flex h-9 items-center rounded-full border border-line">
          <IconButton label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}>
            <ChevronLeft size={16} />
          </IconButton>
          <button
            onClick={() => setMonth(currentMonth())}
            title="Back to this month"
            className="min-w-32 text-center text-sm font-medium"
          >
            {monthLabel(month)}
          </button>
          <IconButton label="Next month" onClick={() => setMonth(shiftMonth(month, 1))}>
            <ChevronRight size={16} />
          </IconButton>
        </div>
        <FilterSelect value={category} onChange={setCategory} active={!!category}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </FilterSelect>
        <Button variant="primary" onClick={editor.create}>
          <Plus size={16} /> Add expense <Kbd className="ml-1 border-white/25 text-white/70">N</Kbd>
        </Button>
      </PageHeader>

      <ChartCard
        className="mb-8"
        title="Spending trend"
        subtitle="Last 6 months by category · click a month to open it"
        action={
          <div className="hidden flex-wrap items-center justify-end gap-x-3 gap-y-1 text-xs text-muted sm:flex">
            {shownCategories.map((c) => (
              <span key={c} className="flex items-center gap-1.5">
                <Swatch color={CATEGORY_COLORS[c]} /> {c}
              </span>
            ))}
          </div>
        }
      >
        <StackedColumns
          columns={trend.map((t) => ({
            key: t.month,
            label: new Date(t.month + "-01T00:00").toLocaleDateString("en-US", { month: "short" }),
            selected: t.month === month,
            onClick: () => setMonth(t.month),
            total: <Money value={t.total} compact />,
            segments: CATEGORIES.map((c) => ({ key: c, value: t.sums[c], color: CATEGORY_COLORS[c] })),
            tip: (
              <>
                <p className="mb-1 font-medium">{monthLabel(t.month)}</p>
                {CATEGORIES.filter((c) => t.sums[c] > 0)
                  .reverse()
                  .map((c) => (
                    <TipRow key={c} color={CATEGORY_COLORS[c]} label={c} value={<Money value={t.sums[c]} />} />
                  ))}
                <TipRow label="Total" value={<Money value={t.total} />} />
              </>
            ),
          }))}
        />
      </ChartCard>

      <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
        <div>
          {rows.length === 0 ? (
            <Empty title="No expenses this month" />
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {rows.map(({ expense: e, date }) => (
                <li key={e.id} className="flex items-center gap-4 py-3">
                  <div className="w-12 shrink-0 text-center">
                    <p className="text-lg leading-none font-semibold tabular-nums">{date.slice(8, 10)}</p>
                    <p className="mt-0.5 text-[11px] text-muted uppercase">
                      {new Date(date + "T00:00").toLocaleDateString("en-US", { weekday: "short" })}
                    </p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-[15px] font-medium">
                      {e.title}
                      {e.monthly && <Repeat size={13} className="shrink-0 text-primary" aria-label="Monthly" />}
                    </p>
                    <p className="truncate text-[13px] text-muted">
                      {e.category}
                      {e.monthly && ` · Every month on the ${ordinal(Number(e.spent_on.slice(8, 10)))}`}
                      {e.notes && ` · ${e.notes}`}
                    </p>
                  </div>
                  <Money value={e.amount} className="text-[15px] font-medium" />
                  <div className="flex shrink-0">
                    <IconButton label="Edit" onClick={() => editor.edit(e)}>
                      <Pencil size={15} />
                    </IconButton>
                    <IconButton
                      label="Delete"
                      className="hover:text-danger"
                      onClick={() =>
                        confirm(e.monthly ? `Delete "${e.title}" from every month?` : `Delete "${e.title}"?`) &&
                        remove("expenses", e.id)
                      }
                    >
                      <Trash2 size={15} />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="h-fit rounded-3xl bg-surface p-6">
          <p className="text-[13px] text-muted">Total spent</p>
          <p className="mt-1 text-[32px] leading-none font-semibold tracking-[-0.03em]">
            <Money value={total} />
          </p>
          {byCategory.length > 0 && (
            <dl className="mt-6 flex flex-col gap-3 text-sm">
              {byCategory.map(([cat, amount]) => (
                <div key={cat}>
                  <div className="flex justify-between">
                    <dt className="flex items-center gap-2 text-muted">
                      <Swatch color={CATEGORY_COLORS[cat]} round /> {cat}
                    </dt>
                    <dd>
                      <Money value={amount} />
                    </dd>
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white">
                    <div className="h-full" style={{ width: `${(amount / total) * 100}%`, background: CATEGORY_COLORS[cat] }} />
                  </div>
                </div>
              ))}
            </dl>
          )}
        </aside>
      </div>

      {editor.open && <ExpenseForm expense={editor.record} month={month} onClose={editor.close} />}
    </>
  );
}

function ExpenseForm({
  expense,
  month,
  onClose,
}: {
  expense: Expense | null;
  month: string;
  onClose: () => void;
}) {
  const { insert, update } = useData();
  const { busy, error, run } = useSubmit();
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    title: expense?.title ?? "",
    category: expense?.category ?? "Other",
    amount: String(expense?.amount ?? ""),
    spent_on: expense?.spent_on ?? (today.startsWith(month) ? today : `${month}-01`),
    notes: expense?.notes ?? "",
    monthly: expense?.monthly ?? false,
  });
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const row = { ...form, title: form.title.trim(), amount: Number(form.amount) || 0 };
    const ok = await run(() => (expense ? update("expenses", expense.id, row) : insert("expenses", [row])));
    if (ok) onClose();
  };

  return (
    <Modal open onClose={onClose} title={expense ? "Edit expense" : "Add expense"}>
      <form onSubmit={submit} className="grid grid-cols-2 gap-4">
        <Field label="What was it for?" className="col-span-2">
          <Input
            required
            placeholder="Office rent"
            value={form.title}
            onChange={(e) => set({ title: e.target.value })}
          />
        </Field>
        <Field label="Amount">
          <MoneyInput required value={form.amount} onChange={(v) => set({ amount: v })} />
        </Field>
        <Field label={form.monthly ? "First payment" : "Date"}>
          <Input required type="date" value={form.spent_on} onChange={(e) => set({ spent_on: e.target.value })} />
        </Field>
        <div className="col-span-2 flex flex-col gap-1.5">
          <span className="text-[13px] font-medium">Category</span>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => set({ category: c })}
                className={
                  form.category === c
                    ? "h-8 rounded-full bg-primary px-3 text-sm font-medium text-white"
                    : "h-8 rounded-full bg-surface px-3 text-sm hover:bg-line"
                }
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <label className="col-span-2 flex cursor-pointer items-center gap-3 rounded-xl border border-line px-3 py-2.5">
          <input
            type="checkbox"
            checked={form.monthly}
            onChange={(e) => set({ monthly: e.target.checked })}
            className="size-4 accent-primary"
          />
          <span className="flex-1">
            <span className="block text-sm font-medium">Repeats every month</span>
            <span className="block text-xs text-muted">
              {form.monthly
                ? `Counts every month from ${monthLabel(form.spent_on.slice(0, 7))}, on the ${ordinal(Number(form.spent_on.slice(8, 10)) || 1)}`
                : "For bills like rent, internet or taxes"}
            </span>
          </span>
          <Repeat size={16} className="text-muted" />
        </label>
        <Field label="Notes" className="col-span-2">
          <Textarea value={form.notes} onChange={(e) => set({ notes: e.target.value })} />
        </Field>
        <div className="col-span-2">
          <FormError message={error} />
        </div>
        <div className="col-span-2 flex justify-end gap-2">
          <Button type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" disabled={busy}>
            {expense ? "Save changes" : "Add expense"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
