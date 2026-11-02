import { currentMonth } from "./format";
import type { Expense, Group, Mentor, Student } from "./types";

/**
 * Expenses that land in `month` ("2026-11"), each with the date it falls on.
 * Monthly ones repeat from their first month on, clamped to short months.
 */
export function expensesInMonth(expenses: Expense[], month: string) {
  const [y, m] = month.split("-").map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  return expenses
    .filter((e) => (e.monthly ? e.spent_on.slice(0, 7) <= month : e.spent_on.startsWith(month)))
    .map((e) => ({
      expense: e,
      date: e.monthly ? `${month}-${String(Math.min(Number(e.spent_on.slice(8, 10)), lastDay)).padStart(2, "0")}` : e.spent_on,
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export type GroupStats = { students: number; expected: number; collected: number };

export function groupStats(students: Student[]) {
  const map = new Map<string, GroupStats>();
  for (const s of students) {
    if (!s.group_id) continue;
    const g = map.get(s.group_id) ?? { students: 0, expected: 0, collected: 0 };
    g.students += 1;
    g.expected += s.monthly_payment;
    if (s.payment_status === "paid") g.collected += s.monthly_payment;
    map.set(s.group_id, g);
  }
  return map;
}

// The share applies to every student's monthly payment in the mentor's groups,
// paid or not, so a mentor's income doesn't swing with who has paid so far.
export function mentorIncome(mentor: Mentor, groups: Group[], stats: Map<string, GroupStats>) {
  const revenue = groups
    .filter((g) => g.mentor_id === mentor.id)
    .reduce((sum, g) => sum + (stats.get(g.id)?.expected ?? 0), 0);
  return mentor.fixed_salary + (revenue * mentor.share_percent) / 100;
}

export function monthlyFinance(data: {
  students: Student[];
  mentors: Mentor[];
  groups: Group[];
  expenses: Expense[];
}) {
  const stats = groupStats(data.students);
  const expected = data.students.reduce((s, x) => s + x.monthly_payment, 0);
  const collected = data.students
    .filter((x) => x.payment_status === "paid")
    .reduce((s, x) => s + x.monthly_payment, 0);
  const payroll = data.mentors.reduce((s, m) => s + mentorIncome(m, data.groups, stats), 0);
  const month = currentMonth();
  const expenses = expensesInMonth(data.expenses, month).reduce((s, x) => s + x.expense.amount, 0);
  return {
    expected,
    collected,
    outstanding: expected - collected,
    payroll,
    expenses,
    net: collected - payroll - expenses,
  };
}
