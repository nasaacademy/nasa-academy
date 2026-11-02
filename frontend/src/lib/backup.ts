import type { Group, PaymentStatus, Student } from "./types";

// One row per student; a group with no students gets one row with blank student fields.
export const BACKUP_COLUMNS = [
  "group_name",
  "group_subject",
  "group_schedule",
  "first_name",
  "last_name",
  "phone",
  "monthly_payment",
  "payment_status",
  "notes",
] as const;

const STATUSES: PaymentStatus[] = ["paid", "unpaid", "partial", "overdue"];

export type BackupGroup = Pick<Group, "name" | "subject" | "days" | "start_time">;
export type BackupStudent = Pick<
  Student,
  "first_name" | "last_name" | "phone" | "monthly_payment" | "payment_status" | "notes"
> & { group_name: string };

/** "Du, Cho, Ju - 15:00" → { days: ["Du","Cho","Ju"], start_time: "15:00" } */
export function parseSchedule(text: string) {
  const [daysPart, time = ""] = text.split(/\s+-\s+/);
  return {
    days: daysPart.split(",").map((d) => d.trim()).filter(Boolean),
    start_time: time.trim(),
  };
}

export function formatSchedule(g: Pick<Group, "days" | "start_time">) {
  return [g.days.join(", "), g.start_time].filter(Boolean).join(" - ");
}

// The old dashboard used "-" for "unknown".
const clean = (v: string | undefined) => {
  const s = (v ?? "").trim();
  return s === "-" ? "" : s;
};

export function readBackup(rows: string[][]) {
  const [head, ...lines] = rows;
  const col = (name: string) => head?.findIndex((h) => h.trim().toLowerCase() === name) ?? -1;
  if (col("group_name") < 0 || col("first_name") < 0) {
    throw new Error("This file isn't a NASA Academy backup (missing group_name / first_name columns).");
  }
  const get = (row: string[], name: string) => clean(col(name) >= 0 ? row[col(name)] : "");

  const groups = new Map<string, BackupGroup>();
  const students: BackupStudent[] = [];
  for (const row of lines) {
    const group_name = get(row, "group_name");
    if (group_name && !groups.has(group_name.toLowerCase())) {
      groups.set(group_name.toLowerCase(), {
        name: group_name,
        subject: get(row, "group_subject"),
        ...parseSchedule(get(row, "group_schedule")),
      });
    }
    const first_name = get(row, "first_name");
    if (!first_name) continue;
    const status = get(row, "payment_status").toLowerCase() as PaymentStatus;
    students.push({
      group_name,
      first_name,
      last_name: get(row, "last_name"),
      phone: get(row, "phone"),
      monthly_payment: Number(get(row, "monthly_payment").replace(/[^\d]/g, "")) || 0,
      payment_status: STATUSES.includes(status) ? status : "unpaid",
      notes: get(row, "notes"),
    });
  }
  return { groups: [...groups.values()], students };
}

export function buildBackup(groups: Group[], students: Student[]) {
  const byId = new Map(groups.map((g) => [g.id, g]));
  const rows: (string | number)[][] = [[...BACKUP_COLUMNS]];
  const groupCols = (g: Group | undefined) => (g ? [g.name, g.subject, formatSchedule(g)] : ["", "", ""]);

  const sorted = [...students].sort(
    (a, b) =>
      (byId.get(a.group_id ?? "")?.name ?? "￿").localeCompare(byId.get(b.group_id ?? "")?.name ?? "￿") ||
      a.first_name.localeCompare(b.first_name) ||
      a.last_name.localeCompare(b.last_name),
  );
  const used = new Set(students.map((s) => s.group_id));
  const empty = groups.filter((g) => !used.has(g.id));

  for (const s of sorted) {
    rows.push([
      ...groupCols(byId.get(s.group_id ?? "")),
      s.first_name,
      s.last_name,
      s.phone,
      s.monthly_payment,
      s.payment_status,
      s.notes,
    ]);
  }
  for (const g of empty) rows.push([...groupCols(g), "", "", "", "", "", ""]);
  return rows;
}

const studentKey = (groupName: string, first: string, last: string) =>
  [groupName, first, last].join("|").toLowerCase();

const STUDENT_FIELDS = ["phone", "monthly_payment", "payment_status", "notes"] as const;
const GROUP_FIELDS = ["subject", "start_time"] as const;

/**
 * Compares a backup with the current data. Students are matched by group + first + last name;
 * matches get their phone, payment and notes updated. Nothing is ever deleted.
 */
export function planImport(
  backup: ReturnType<typeof readBackup>,
  groups: Group[],
  students: Student[],
) {
  const groupByName = new Map(groups.map((g) => [g.name.toLowerCase(), g]));
  const groupName = new Map(groups.map((g) => [g.id, g.name]));
  const existing = new Map<string, Student>();
  for (const s of students) {
    const key = studentKey(groupName.get(s.group_id ?? "") ?? "", s.first_name, s.last_name);
    if (!existing.has(key)) existing.set(key, s);
  }

  const newGroups: BackupGroup[] = [];
  const groupUpdates: { id: string; patch: Partial<Group> }[] = [];
  for (const g of backup.groups) {
    const current = groupByName.get(g.name.toLowerCase());
    if (!current) {
      newGroups.push(g);
      continue;
    }
    const patch: Partial<Group> = {};
    for (const f of GROUP_FIELDS) if (g[f] && g[f] !== current[f]) patch[f] = g[f];
    if (g.days.length && g.days.join() !== current.days.join()) patch.days = g.days;
    if (Object.keys(patch).length) groupUpdates.push({ id: current.id, patch });
  }

  const newStudents: BackupStudent[] = [];
  const studentUpdates: { id: string; patch: Partial<Student> }[] = [];
  let unchanged = 0;
  const seen = new Set<string>();
  for (const s of backup.students) {
    const key = studentKey(s.group_name, s.first_name, s.last_name);
    if (seen.has(key)) continue; // same person listed twice in one group
    seen.add(key);
    const current = existing.get(key);
    if (!current) {
      newStudents.push(s);
      continue;
    }
    const patch: Partial<Student> = {};
    for (const f of STUDENT_FIELDS) {
      if (s[f] !== current[f]) (patch as Record<string, unknown>)[f] = s[f];
    }
    if (Object.keys(patch).length) studentUpdates.push({ id: current.id, patch });
    else unchanged++;
  }

  return { newGroups, groupUpdates, newStudents, studentUpdates, unchanged };
}

export type ImportPlan = ReturnType<typeof planImport>;
