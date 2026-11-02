"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { useData } from "@/components/data-provider";
import { useEditor, useNewShortcut, useSubmit } from "@/components/hooks";
import {
  Avatar,
  Button,
  Empty,
  Field,
  FormError,
  IconButton,
  Input,
  Kbd,
  Modal,
  MoneyInput,
  PercentInput,
  PhoneInput,
  Money,
  PageHeader,
  SearchBox,
  Textarea,
} from "@/components/ui";
import { groupStats, mentorIncome } from "@/lib/finance";
import { fullName, initials, matches } from "@/lib/format";
import type { Mentor } from "@/lib/types";

export function MentorsView() {
  const params = useSearchParams();
  return <Mentors key={params.toString()} initialQuery={params.get("q") ?? ""} />;
}

function Mentors({ initialQuery }: { initialQuery: string }) {
  const { mentors, groups, students, remove } = useData();
  const [query, setQuery] = useState(initialQuery);
  const editor = useEditor<Mentor>();
  useNewShortcut(editor.create);

  const stats = groupStats(students);
  const rows = mentors.filter((m) => matches(query, fullName(m), m.subjects, m.phone));

  const onDelete = (m: Mentor) => {
    if (confirm(`Delete ${fullName(m)}? Their groups will be left without a mentor.`)) remove("mentors", m.id);
  };

  return (
    <>
      <PageHeader title="Mentors" subtitle={`${mentors.length} mentors on the team`}>
        <SearchBox value={query} onChange={setQuery} placeholder="Name, subject, phone…" />
        <Button variant="primary" onClick={editor.create}>
          <Plus size={16} /> Add mentor <Kbd className="ml-1 border-white/25 text-white/70">N</Kbd>
        </Button>
      </PageHeader>

      {rows.length === 0 ? (
        <Empty title="No mentors found" />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((m) => {
            const own = groups.filter((g) => g.mentor_id === m.id);
            const studentCount = own.reduce((n, g) => n + (stats.get(g.id)?.students ?? 0), 0);
            return (
              <article key={m.id} className="flex flex-col rounded-3xl bg-surface p-5">
                <div className="flex items-start gap-3">
                  <span className="[&>span]:bg-white">
                    <Avatar text={initials(m)} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-[17px] font-semibold tracking-[-0.02em]">{fullName(m)}</h2>
                    <p className="truncate text-[13px] text-muted">{m.subjects || "—"}</p>
                  </div>
                  <div className="-mt-1 -mr-2 flex shrink-0">
                    <IconButton label="Edit" onClick={() => editor.edit(m)} className="hover:bg-white">
                      <Pencil size={15} />
                    </IconButton>
                    <IconButton
                      label="Delete"
                      onClick={() => onDelete(m)}
                      className="hover:bg-white hover:text-danger"
                    >
                      <Trash2 size={15} />
                    </IconButton>
                  </div>
                </div>

                {m.phone && (
                  <a
                    href={`tel:${m.phone.replace(/[^\d+]/g, "")}`}
                    className="mt-4 flex w-fit items-center gap-2 text-[13px] text-ink hover:underline"
                  >
                    <Phone size={13} className="text-muted" /> {m.phone}
                  </a>
                )}
                {m.notes && <p className="mt-2 text-[13px] text-muted">{m.notes}</p>}

                <p className="mt-4 flex flex-wrap gap-1.5">
                  {own.length === 0 && <span className="text-[13px] text-muted">No groups</span>}
                  {own.map((g) => (
                    <span key={g.id} className="rounded-full bg-white px-2.5 py-1 text-xs">
                      {g.name}
                    </span>
                  ))}
                </p>

                <dl className="mt-auto grid grid-cols-2 gap-2 pt-5">
                  <div className="rounded-2xl bg-white p-3">
                    <dt className="text-xs text-muted">Monthly income</dt>
                    <dd className="mt-1 text-xl font-semibold">
                      <Money value={mentorIncome(m, groups, stats)} />
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-white p-3">
                    <dt className="text-xs text-muted">Students</dt>
                    <dd className="mt-1 text-xl font-semibold tabular-nums">{studentCount}</dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      )}

      {editor.open && <MentorForm mentor={editor.record} onClose={editor.close} />}
    </>
  );
}

function MentorForm({ mentor, onClose }: { mentor: Mentor | null; onClose: () => void }) {
  const { insert, update } = useData();
  const { busy, error, run } = useSubmit();
  const [form, setForm] = useState({
    first_name: mentor?.first_name ?? "",
    last_name: mentor?.last_name ?? "",
    subjects: mentor?.subjects ?? "",
    phone: mentor?.phone ?? "",
    share_percent: String(mentor?.share_percent ?? 40),
    fixed_salary: String(mentor?.fixed_salary ?? 0),
    notes: mentor?.notes ?? "",
  });
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const row = {
      ...form,
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      share_percent: Number(form.share_percent) || 0,
      fixed_salary: Number(form.fixed_salary) || 0,
    };
    const ok = await run(() => (mentor ? update("mentors", mentor.id, row) : insert("mentors", [row])));
    if (ok) onClose();
  };

  return (
    <Modal open onClose={onClose} title={mentor ? "Edit mentor" : "Add mentor"}>
      <form onSubmit={submit} className="grid grid-cols-2 gap-4">
        <Field label="First name">
          <Input required value={form.first_name} onChange={(e) => set({ first_name: e.target.value })} />
        </Field>
        <Field label="Last name">
          <Input value={form.last_name} onChange={(e) => set({ last_name: e.target.value })} />
        </Field>
        <Field label="Subjects">
          <Input
            placeholder="Ingliz tili, IT"
            value={form.subjects}
            onChange={(e) => set({ subjects: e.target.value })}
          />
        </Field>
        <Field label="Phone">
          <PhoneInput value={form.phone} onChange={(phone) => set({ phone })} />
        </Field>
        <Field label="Share of group revenue" hint="Percent of all students' monthly payments, paid or not">
          <PercentInput value={form.share_percent} onChange={(v) => set({ share_percent: v })} />
        </Field>
        <Field label="Fixed monthly salary" hint="Added on top of the share">
          <MoneyInput value={form.fixed_salary} onChange={(v) => set({ fixed_salary: v })} />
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
            {mentor ? "Save changes" : "Add mentor"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
