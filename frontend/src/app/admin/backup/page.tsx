"use client";

import { useRef, useState } from "react";
import { Download, FileUp, Upload } from "lucide-react";
import { useData } from "@/components/data-provider";
import { useSubmit } from "@/components/hooks";
import { Button, FormError, PageHeader } from "@/components/ui";
import { buildBackup, planImport, readBackup, type ImportPlan } from "@/lib/backup";
import { download, parseCsv, toCsv } from "@/lib/csv";

// Run async jobs a few at a time so a big import doesn't flood the API.
async function inBatches<T>(items: T[], size: number, fn: (item: T) => Promise<unknown>) {
  for (let i = 0; i < items.length; i += size) await Promise.all(items.slice(i, i + size).map(fn));
}

export default function BackupPage() {
  const { groups, students, insert, update } = useData();
  const file = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ name: string; plan: ImportPlan } | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const reading = useSubmit();
  const applying = useSubmit();

  const exportCsv = () =>
    download(
      `nasa-academy-backup-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(buildBackup(groups, students)),
    );

  const readFile = (f: File) =>
    reading.run(async () => {
      setResult(null);
      setPending(null);
      const backup = readBackup(parseCsv(await f.text()));
      setPending({ name: f.name, plan: planImport(backup, groups, students) });
    });

  const apply = () =>
    applying.run(async () => {
      if (!pending) return;
      const { newGroups, groupUpdates, newStudents, studentUpdates } = pending.plan;

      const groupId = new Map(groups.map((g) => [g.name.toLowerCase(), g.id]));
      if (newGroups.length) {
        for (const g of await insert("groups", newGroups)) groupId.set(g.name.toLowerCase(), g.id);
      }
      await inBatches(groupUpdates, 8, (u) => update("groups", u.id, u.patch));

      if (newStudents.length) {
        await insert(
          "students",
          newStudents.map(({ group_name, ...s }) => ({
            ...s,
            group_id: groupId.get(group_name.toLowerCase()) ?? null,
          })),
        );
      }
      await inBatches(studentUpdates, 8, (u) => update("students", u.id, u.patch));

      setResult(
        `Imported ${pending.name}: ${newGroups.length} new groups, ${newStudents.length} new students, ` +
          `${studentUpdates.length + groupUpdates.length} records updated.`,
      );
      setPending(null);
    });

  const plan = pending?.plan;
  const nothingToDo =
    plan &&
    !plan.newGroups.length &&
    !plan.groupUpdates.length &&
    !plan.newStudents.length &&
    !plan.studentUpdates.length;

  return (
    <>
      <PageHeader title="Backup" subtitle="Export or restore groups and students as a CSV file." />

      <div className="grid gap-3 md:grid-cols-2">
        <section className="flex flex-col rounded-3xl bg-surface p-6">
          <h2 className="text-[17px] font-semibold tracking-[-0.02em]">Export</h2>
          <p className="mt-1 text-sm text-muted">
            One row per student with their group, schedule, phone, payment and notes. Opens in Excel and can be
            imported back here.
          </p>
          <p className="mt-6 text-sm">
            {groups.length} groups · {students.length} students
          </p>
          <div className="mt-4">
            <Button variant="primary" onClick={exportCsv}>
              <Download size={15} /> Export CSV
            </Button>
          </div>
        </section>

        <section className="flex flex-col rounded-3xl bg-surface p-6">
          <h2 className="text-[17px] font-semibold tracking-[-0.02em]">Import</h2>
          <p className="mt-1 text-sm text-muted">
            New groups and students are added. Students already here (same group and name) get their phone,
            payment and notes updated from the file. Nothing is deleted.
          </p>
          <input
            ref={file}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) readFile(f);
              e.target.value = "";
            }}
          />
          <div className="mt-auto flex flex-col gap-3 pt-6">
            <div>
              <Button
                onClick={() => file.current?.click()}
                disabled={reading.busy || applying.busy}
                className="bg-white hover:bg-line"
              >
                <Upload size={15} /> Choose CSV file
              </Button>
            </div>
            <FormError message={reading.error} />
            {result && <p className="rounded-xl bg-good-bg px-3 py-2 text-sm text-good">{result}</p>}
          </div>
        </section>
      </div>

      {pending && plan && (
        <section className="mt-3 rounded-3xl border border-line p-6">
          <div className="flex items-center gap-2">
            <FileUp size={16} className="text-muted" />
            <h2 className="truncate text-[17px] font-semibold tracking-[-0.02em]">{pending.name}</h2>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Count label="New groups" value={plan.newGroups.length} />
            <Count label="New students" value={plan.newStudents.length} />
            <Count label="Updated" value={plan.studentUpdates.length + plan.groupUpdates.length} />
            <Count label="Unchanged" value={plan.unchanged} />
          </dl>

          {plan.studentUpdates.length > 0 && (
            <details className="mt-5 text-sm">
              <summary className="cursor-pointer text-muted">Show what changes</summary>
              <ul className="mt-3 divide-y divide-line">
                {plan.studentUpdates.map((u) => {
                  const s = students.find((x) => x.id === u.id);
                  return (
                    <li key={u.id} className="flex flex-wrap gap-x-3 py-2">
                      <span className="font-medium">
                        {s?.first_name} {s?.last_name}
                      </span>
                      <span className="text-muted">
                        {Object.entries(u.patch)
                          .map(([k, v]) => `${k.replace("_", " ")} → ${v === "" ? "empty" : v}`)
                          .join(", ")}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </details>
          )}

          <FormError message={applying.error} />
          <div className="mt-5 flex justify-end gap-2">
            <Button onClick={() => setPending(null)} disabled={applying.busy}>
              Cancel
            </Button>
            <Button variant="primary" onClick={apply} disabled={applying.busy || !!nothingToDo}>
              {applying.busy ? "Importing…" : nothingToDo ? "Already up to date" : "Import"}
            </Button>
          </div>
        </section>
      )}
    </>
  );
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-surface p-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
