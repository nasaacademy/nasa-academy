"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useData } from "@/components/data-provider";
import { useEditor, useNewShortcut, useSubmit } from "@/components/hooks";
import {
  Avatar,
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
  PhoneInput,
  Money,
  PageHeader,
  SearchBox,
  Segmented,
  Select,
  StatusBadge,
  Toolbar,
  Textarea,
} from "@/components/ui";
import { fullName, initials, matches } from "@/lib/format";
import type { PaymentStatus, Student } from "@/lib/types";

// "due" = anything not fully paid (unpaid, partial, overdue).
type StatusFilter = "all" | "due" | "paid";
const STATUS_FILTERS: [StatusFilter, string][] = [
  ["all", "All"],
  ["due", "Not paid"],
  ["paid", "Paid"],
];

// Re-mount when the URL filters change (e.g. jumping here from search).
export function StudentsView() {
  const params = useSearchParams();
  return <Students key={params.toString()} params={params} />;
}

function Students({ params }: { params: URLSearchParams }) {
  const { students, groups, remove, resetPayments } = useData();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [groupId, setGroupId] = useState(params.get("group") ?? "");
  const [status, setStatus] = useState<StatusFilter>(() => {
    const p = params.get("status");
    return p === "paid" ? "paid" : p === "due" || p === "unpaid" ? "due" : "all";
  });
  const [confirmReset, setConfirmReset] = useState(false);
  const editor = useEditor<Student>();
  useNewShortcut(editor.create);

  const groupName = new Map(groups.map((g) => [g.id, g.name]));
  const rows = students.filter(
    (s) =>
      (status === "all" || (status === "paid") === (s.payment_status === "paid")) &&
      (!groupId || (groupId === "none" ? !s.group_id : s.group_id === groupId)) &&
      matches(query, fullName(s), s.phone, s.notes, s.payment_status, groupName.get(s.group_id ?? "")),
  );


  const onDelete = (s: Student) => {
    if (confirm(`Delete ${fullName(s)}?`)) remove("students", s.id);
  };

  return (
    <>
      <PageHeader title="Students" subtitle={`${students.length} enrolled`}>
        <Button onClick={() => setConfirmReset(true)}>
          <RotateCcw size={15} /> New month
        </Button>
        <Button variant="primary" onClick={editor.create}>
          <Plus size={16} /> Add student <Kbd className="ml-1 border-white/25 text-white/70">N</Kbd>
        </Button>
      </PageHeader>

      <Toolbar right={`${rows.length} of ${students.length}`}>
        <SearchBox value={query} onChange={setQuery} placeholder="Name, phone, group…" />
        <FilterSelect value={groupId} onChange={setGroupId} active={!!groupId}>
          <option value="">All groups</option>
          <option value="none">No group</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </FilterSelect>
        <Segmented value={status} onChange={setStatus} options={STATUS_FILTERS} />
      </Toolbar>

      {rows.length === 0 ? (
        <Empty title="No students found">Try a different search or filter.</Empty>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-180 text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[13px] text-muted">
                <th className="py-3 pr-4 font-normal">Name</th>
                <th className="py-3 pr-4 font-normal">Group</th>
                <th className="py-3 pr-4 font-normal">Phone</th>
                <th className="py-3 pr-4 text-right font-normal">Monthly</th>
                <th className="py-3 pr-4 font-normal">Payment</th>
                <th className="py-3 font-normal" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-3">
                      <Avatar text={initials(s)} />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{fullName(s)}</p>
                        {s.notes && <p className="max-w-56 truncate text-xs text-muted">{s.notes}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 pr-4 text-muted">{groupName.get(s.group_id ?? "") ?? "—"}</td>
                  <td className="py-2.5 pr-4 whitespace-nowrap text-muted tabular-nums">{s.phone || "—"}</td>
                  <td className="py-2.5 pr-4 text-right">
                    <Money value={s.monthly_payment} />
                  </td>
                  <td className="py-2.5 pr-4">
                    <StatusBadge status={s.payment_status} />
                  </td>
                  <td className="py-2.5 text-right whitespace-nowrap">
                    <IconButton label="Edit" onClick={() => editor.edit(s)}>
                      <Pencil size={15} />
                    </IconButton>
                    <IconButton label="Delete" onClick={() => onDelete(s)} className="hover:text-danger">
                      <Trash2 size={15} />
                    </IconButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editor.open && (
        <StudentForm
          student={editor.record}
          defaultGroup={groupId && groupId !== "none" ? groupId : ""}
          onClose={editor.close}
        />
      )}

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Start a new month?"
        description="Everyone marked paid goes back to unpaid. Partial and overdue students keep their status. Use this at the start of each billing month."
      >
        <div className="flex justify-end gap-2">
          <Button onClick={() => setConfirmReset(false)}>Cancel</Button>
          <Button
            variant="primary"
            onClick={async () => {
              await resetPayments();
              setConfirmReset(false);
            }}
          >
            Mark all unpaid
          </Button>
        </div>
      </Modal>
    </>
  );
}

function StudentForm({
  student,
  defaultGroup,
  onClose,
}: {
  student: Student | null;
  defaultGroup: string;
  onClose: () => void;
}) {
  const { groups, insert, update } = useData();
  const { busy, error, run } = useSubmit();
  const initialGroup = student?.group_id ?? defaultGroup;
  const [form, setForm] = useState({
    first_name: student?.first_name ?? "",
    last_name: student?.last_name ?? "",
    phone: student?.phone ?? "",
    group_id: initialGroup,
    monthly_payment: String(
      student?.monthly_payment ?? groups.find((g) => g.id === initialGroup)?.monthly_price ?? 0,
    ),
    payment_status: student?.payment_status ?? ("unpaid" as PaymentStatus),
    notes: student?.notes ?? "",
  });
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const row = {
      ...form,
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      group_id: form.group_id || null,
      monthly_payment: Number(form.monthly_payment) || 0,
    };
    const ok = await run(() =>
      student ? update("students", student.id, row) : insert("students", [row]),
    );
    if (ok) onClose();
  };

  return (
    <Modal open onClose={onClose} title={student ? "Edit student" : "Add student"}>
      <form onSubmit={submit} className="grid grid-cols-2 gap-4">
        <Field label="First name">
          <Input required value={form.first_name} onChange={(e) => set({ first_name: e.target.value })} />
        </Field>
        <Field label="Last name">
          <Input value={form.last_name} onChange={(e) => set({ last_name: e.target.value })} />
        </Field>
        <Field label="Phone">
          <PhoneInput value={form.phone} onChange={(phone) => set({ phone })} />
        </Field>
        <Field label="Group">
          <Select
            value={form.group_id}
            onChange={(e) => {
              const g = groups.find((x) => x.id === e.target.value);
              set({
                group_id: e.target.value,
                ...(!student && g ? { monthly_payment: String(g.monthly_price) } : {}),
              });
            }}
          >
            <option value="">No group</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Monthly payment">
          <MoneyInput value={form.monthly_payment} onChange={(v) => set({ monthly_payment: v })} />
        </Field>
        <Field label="Payment status">
          <Select
            value={form.payment_status}
            onChange={(e) => set({ payment_status: e.target.value as PaymentStatus })}
          >
            <option value="unpaid">Unpaid</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="overdue">Overdue</option>
          </Select>
        </Field>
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
            {student ? "Save changes" : "Add student"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
