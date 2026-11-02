"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import type { Expense, Group, Mentor, Staff, StaffRole, Student, Tables } from "@/lib/types";

type TableName = keyof Tables;
type Me = { email: string; role: StaffRole | null };

type State = {
  mentors: Mentor[];
  groups: Group[];
  students: Student[];
  expenses: Expense[];
  staff: Staff[];
};

type Ctx = State & {
  me: Me | null;
  loading: boolean;
  error: string | null;
  showMoney: boolean;
  toggleMoney: () => void;
  reload: () => Promise<void>;
  insert: <T extends TableName>(table: T, rows: Partial<Tables[T]>[]) => Promise<Tables[T][]>;
  update: <T extends TableName>(table: T, key: string, patch: Partial<Tables[T]>) => Promise<void>;
  remove: (table: TableName, key: string) => Promise<void>;
  resetPayments: () => Promise<number>;
};

const DataContext = createContext<Ctx | null>(null);

const empty: State = { mentors: [], groups: [], students: [], expenses: [], staff: [] };

// The staff table is keyed by email; everything else by id.
const keyOf = (table: TableName) => (table === "staff" ? "email" : "id");

const orderOf: Record<TableName, [string, boolean]> = {
  mentors: ["first_name", true],
  groups: ["name", true],
  students: ["first_name", true],
  expenses: ["spent_on", false],
  staff: ["created_at", true],
};

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(empty);
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showMoney, setShowMoney] = useState(false);

  useEffect(() => {
    try {
      // Read once after mount; localStorage isn't available during prerender.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowMoney(localStorage.getItem("show-money") === "1");
    } catch {}
  }, []);

  const toggleMoney = useCallback(() => {
    setShowMoney((v) => {
      try {
        localStorage.setItem("show-money", v ? "0" : "1");
      } catch {}
      return !v;
    });
  }, []);

  const reload = useCallback(async () => {
    const db = supabase();
    const { data: auth } = await db.auth.getUser();
    const email = auth.user?.email ?? "";

    const tables = Object.keys(orderOf) as TableName[];
    const results = await Promise.all(
      tables.map((t) =>
        db.from(t).select("*").order(orderOf[t][0], { ascending: orderOf[t][1] }),
      ),
    );
    const failed = results.find((r) => r.error);
    if (failed?.error) {
      setError(failed.error.message);
    } else {
      setError(null);
      const next = Object.fromEntries(tables.map((t, i) => [t, results[i].data ?? []])) as State;
      setState(next);
      const role = next.staff.find((s) => s.email.toLowerCase() === email.toLowerCase())?.role;
      setMe({ email, role: role ?? null });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // Initial load of every table into the client store.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, [reload]);

  const insert = useCallback(async <T extends TableName>(table: T, rows: Partial<Tables[T]>[]) => {
    const { data, error } = await supabase().from(table).insert(rows).select();
    if (error) throw new Error(error.message);
    setState((s) => ({ ...s, [table]: [...(data as Tables[T][]), ...s[table]] }));
    return data as Tables[T][];
  }, []);

  const update = useCallback(
    async <T extends TableName>(table: T, key: string, patch: Partial<Tables[T]>) => {
      const k = keyOf(table);
      const { data, error } = await supabase().from(table).update(patch).eq(k, key).select().single();
      if (error) throw new Error(error.message);
      setState((s) => ({
        ...s,
        [table]: (s[table] as Tables[T][]).map((row) =>
          (row as Record<string, unknown>)[k] === key ? (data as Tables[T]) : row,
        ),
      }));
    },
    [],
  );

  const remove = useCallback(async (table: TableName, key: string) => {
    const k = keyOf(table);
    const { error } = await supabase().from(table).delete().eq(k, key);
    if (error) throw new Error(error.message);
    setState((s) => ({
      ...s,
      [table]: (s[table] as unknown as Record<string, unknown>[]).filter((row) => row[k] !== key),
    }));
  }, []);

  const resetPayments = useCallback(async () => {
    const { data, error } = await supabase().rpc("reset_payments");
    if (error) throw new Error(error.message);
    setState((s) => ({
      ...s,
      // Mirrors reset_payments(): only fully paid students flip; partial/overdue keep their status.
      students: s.students.map((x) =>
        x.payment_status === "paid" ? { ...x, payment_status: "unpaid" as const } : x,
      ),
    }));
    return data as number;
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ...state,
      me,
      loading,
      error,
      showMoney,
      toggleMoney,
      reload,
      insert,
      update,
      remove,
      resetPayments,
    }),
    [state, me, loading, error, showMoney, toggleMoney, reload, insert, update, remove, resetPayments],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside <DataProvider>");
  return ctx;
}
