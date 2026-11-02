"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Pencil, Plus, Trash2 } from "lucide-react";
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
  SearchBox,
  Select,
  cx,
} from "@/components/ui";
import { groupStats } from "@/lib/finance";
import { fullName, matches, schedule } from "@/lib/format";
import { WEEK_DAYS, type Group } from "@/lib/types";

export default function GroupsPage() {
  const { groups, mentors, students, remove } = useData();
  const [copied, setCopied] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [mentorId, setMentorId] = useState("");
  const editor = useEditor<Group>();
  useNewShortcut(editor.create);

  const stats = groupStats(students);
  const mentorName = new Map(mentors.map((m) => [m.id, fullName(m)]));
  const shown = groups.filter(
    (g) =>
      (!mentorId || g.mentor_id === mentorId) &&
      matches(query, g.name, g.subject, mentorName.get(g.mentor_id ?? "")),
  );

  const copyRoster = async (g: Group) => {
    const roster = students
      .filter((s) => s.group_id === g.id)
      .map((s, i) => `${i + 1}. ${fullName(s)}${s.phone ? ` — ${s.phone}` : ""}`);
    const text = [g.name, schedule(g), "", ...roster].join("\n");
    await navigator.clipboard.writeText(text);
    setCopied(g.id);
    setTimeout(() => setCopied((c) => (c === g.id ? null : c)), 1500);
  };

  const onDelete = (g: Group) => {
    const n = stats.get(g.id)?.students ?? 0;
    const msg = n ? `Delete ${g.name}? Its ${n} students will be left without a group.` : `Delete ${g.name}?`;
    if (confirm(msg)) remove("groups", g.id);
  };

  return (
    <>
      <PageHeader title="Groups" subtitle={`${groups.length} active groups`}>
        <SearchBox value={query} onChange={setQuery} placeholder="Group or subject…" />
        <FilterSelect value={mentorId} onChange={setMentorId} active={!!mentorId}>
          <option value="">All mentors</option>
          {mentors.map((m) => (
            <option key={m.id} value={m.id}>
              {fullName(m)}
            </option>
          ))}
        </FilterSelect>
        <Button variant="primary" onClick={editor.create}>
          <Plus size={16} /> Add group <Kbd className="ml-1 border-white/25 text-white/70">N</Kbd>
        </Button>
      </PageHeader>

      {groups.length === 0 ? (
        <Empty title="No groups yet">Create your first group to start enrolling students.</Empty>
      ) : shown.length === 0 ? (
        <Empty title="No groups match">Try a different search or mentor.</Empty>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((g) => {
            const s = stats.get(g.id);
            return (
              <article key={g.id} className="flex flex-col rounded-3xl bg-surface p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-[17px] font-semibold tracking-[-0.02em]">{g.name}</h2>
                    <p className="mt-0.5 truncate text-[13px] text-muted">
                      {[g.subject, mentorName.get(g.mentor_id ?? "") ?? "No mentor"].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <div className="-mt-1 -mr-2 flex shrink-0">
                    <IconButton label="Edit" onClick={() => editor.edit(g)} className="hover:bg-white">
                      <Pencil size={15} />
                    </IconButton>
                    <IconButton
                      label="Delete"
                      onClick={() => onDelete(g)}
                      className="hover:bg-white hover:text-danger"
                    >
                      <Trash2 size={15} />
                    </IconButton>
                  </div>
                </div>

                <p className="mt-3 text-[13px] text-ink">{schedule(g)}</p>

                <dl className="mt-6 grid grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-white p-3">
                    <dt className="text-xs text-muted">Students</dt>
                    <dd className="mt-1 text-xl font-semibold tabular-nums">{s?.students ?? 0}</dd>
                  </div>
                  <div className="rounded-2xl bg-white p-3">
                    <dt className="text-xs text-muted">Monthly revenue</dt>
                    <dd className="mt-1 text-xl font-semibold">
                      <Money value={s?.expected ?? 0} />
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex gap-2">
                  <Link
                    href={`/admin/students?group=${g.id}`}
                    className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary text-sm font-medium text-white hover:bg-primary/90"
                  >
                    View students <ArrowRight size={14} />
                  </Link>
                  <Button onClick={() => copyRoster(g)} className={cx("bg-white hover:bg-line")}>
                    {copied === g.id ? <Check size={15} /> : <Copy size={15} />}
                    {copied === g.id ? "Copied" : "Copy"}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editor.open && <GroupForm group={editor.record} onClose={editor.close} />}
    </>
  );
}

function GroupForm({ group, onClose }: { group: Group | null; onClose: () => void }) {
  const { mentors, insert, update } = useData();
  const { busy, error, run } = useSubmit();
  const [form, setForm] = useState({
    name: group?.name ?? "",
    subject: group?.subject ?? "",
    mentor_id: group?.mentor_id ?? "",
    days: group?.days ?? [],
    start_time: group?.start_time ?? "",
    monthly_price: String(group?.monthly_price ?? 0),
  });
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const toggleDay = (d: string) =>
    set({
      days: form.days.includes(d)
        ? form.days.filter((x) => x !== d)
        : WEEK_DAYS.filter((x) => x === d || form.days.includes(x)),
    });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const row = {
      ...form,
      name: form.name.trim(),
      subject: form.subject.trim(),
      mentor_id: form.mentor_id || null,
      monthly_price: Number(form.monthly_price) || 0,
    };
    const ok = await run(() => (group ? update("groups", group.id, row) : insert("groups", [row])));
    if (ok) onClose();
  };

  return (
    <Modal open onClose={onClose} title={group ? "Edit group" : "Add group"}>
      <form onSubmit={submit} className="grid grid-cols-2 gap-4">
        <Field label="Name" className="col-span-2">
          <Input
            required
            placeholder="Ingliz tili – Beginner"
            value={form.name}
            onChange={(e) => set({ name: e.target.value })}
          />
        </Field>
        <Field label="Subject">
          <Input
            placeholder="Ingliz tili"
            value={form.subject}
            onChange={(e) => set({ subject: e.target.value })}
          />
        </Field>
        <Field label="Mentor">
          <Select value={form.mentor_id} onChange={(e) => set({ mentor_id: e.target.value })}>
            <option value="">No mentor</option>
            {mentors.map((m) => (
              <option key={m.id} value={m.id}>
                {fullName(m)} — {m.subjects}
              </option>
            ))}
          </Select>
        </Field>
        <div className="col-span-2 flex flex-col gap-1.5">
          <span className="text-[13px] font-medium">Days</span>
          <div className="flex flex-wrap gap-1.5">
            {WEEK_DAYS.map((d) => (
              <button
                type="button"
                key={d}
                onClick={() => toggleDay(d)}
                className={cx(
                  "h-9 min-w-12 rounded-full px-3 text-sm",
                  form.days.includes(d) ? "bg-primary font-medium text-white" : "bg-surface text-ink hover:bg-line",
                )}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <Field label="Start time">
          <Input type="time" value={form.start_time} onChange={(e) => set({ start_time: e.target.value })} />
        </Field>
        <Field label="Monthly price" hint="Default payment for new students">
          <MoneyInput value={form.monthly_price} onChange={(v) => set({ monthly_price: v })} />
        </Field>
        <div className="col-span-2">
          <FormError message={error} />
        </div>
        <div className="col-span-2 flex justify-end gap-2">
          <Button type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" disabled={busy}>
            {group ? "Save changes" : "Add group"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
