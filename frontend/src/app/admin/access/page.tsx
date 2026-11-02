"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useData } from "@/components/data-provider";
import { useSubmit } from "@/components/hooks";
import { Badge, Button, FilterSelect, FormError, IconButton, PageHeader } from "@/components/ui";
import type { StaffRole } from "@/lib/types";

export default function AccessPage() {
  const { staff, me, insert, update, remove } = useData();
  const isOwner = me?.role === "owner";
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("admin");
  const { busy, error, run } = useSubmit();

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await run(() => insert("staff", [{ email: email.trim().toLowerCase(), role }]));
    if (ok) setEmail("");
  };

  return (
    <>
      <PageHeader title="Access" subtitle="People who can sign in and see this dashboard." />

      {isOwner ? (
        <form onSubmit={add} className="mb-8 flex flex-wrap items-center gap-2">
          <input
            type="email"
            required
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-9 min-w-60 flex-1 rounded-full border border-line px-4 text-sm outline-none placeholder:text-faint focus:border-primary"
          />
          <FilterSelect value={role} onChange={(v) => setRole(v as StaffRole)}>
            <option value="admin">Admin</option>
            <option value="owner">Owner</option>
          </FilterSelect>
          <Button variant="primary" disabled={busy}>
            Give access
          </Button>
          {error && (
            <div className="w-full">
              <FormError message={error} />
            </div>
          )}
        </form>
      ) : (
        <p className="mb-8 rounded-3xl bg-surface px-5 py-4 text-sm text-muted">
          Only owners can change who has access.
        </p>
      )}

      <ul className="divide-y divide-line border-y border-line">
        {staff.map((s) => {
          const self = s.email.toLowerCase() === me?.email.toLowerCase();
          return (
            <li key={s.email} className="flex items-center gap-4 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-medium">
                  {s.email} {self && <span className="font-normal text-muted">(you)</span>}
                </p>
                <p className="text-[13px] text-muted">
                  Added {new Date(s.created_at).toLocaleDateString("en-US", { dateStyle: "medium" })}
                </p>
              </div>
              {isOwner && !self ? (
                <>
                  <FilterSelect
                    value={s.role}
                    onChange={(v) => update("staff", s.email, { role: v as StaffRole })}
                  >
                    <option value="admin">Admin</option>
                    <option value="owner">Owner</option>
                  </FilterSelect>
                  <IconButton
                    label="Remove access"
                    className="hover:text-danger"
                    onClick={() => confirm(`Remove access for ${s.email}?`) && remove("staff", s.email)}
                  >
                    <Trash2 size={15} />
                  </IconButton>
                </>
              ) : (
                <Badge className="capitalize">{s.role}</Badge>
              )}
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-[13px] text-muted">
        New people create their own password on the sign-in page, using the email you add here.
      </p>
    </>
  );
}
