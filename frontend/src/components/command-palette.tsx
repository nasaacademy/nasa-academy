"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Eye, Search } from "lucide-react";
import { useData } from "./data-provider";
import { NAV } from "./nav";
import { Kbd, cx } from "./ui";
import { fullName, matches } from "@/lib/format";

type Item = { id: string; label: string; hint: string; run: () => void };

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { students, groups, mentors, toggleMoney, showMoney } = useData();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const items = useMemo<Item[]>(() => {
    const go = (href: string) => () => router.push(href);
    const groupName = new Map(groups.map((g) => [g.id, g.name]));
    const list: Item[] = [
      ...NAV.map((n) => ({ id: n.href, label: n.label, hint: "Page", run: go(n.href) })),
      {
        id: "money",
        label: showMoney ? "Hide earnings" : "Show earnings",
        hint: "Action",
        run: toggleMoney,
      },
    ];
    if (query.trim()) {
      for (const g of groups)
        list.push({
          id: g.id,
          label: g.name,
          hint: "Group",
          run: go(`/admin/students?group=${g.id}`),
        });
      for (const m of mentors)
        list.push({
          id: m.id,
          label: fullName(m),
          hint: `Mentor · ${m.subjects}`,
          run: go(`/admin/mentors?q=${encodeURIComponent(fullName(m))}`),
        });
      for (const s of students)
        list.push({
          id: s.id,
          label: fullName(s),
          hint: `Student · ${groupName.get(s.group_id ?? "") ?? "No group"}`,
          run: go(`/admin/students?q=${encodeURIComponent(fullName(s))}`),
        });
    }
    return list.filter((i) => matches(query, i.label, i.hint)).slice(0, 40);
  }, [query, groups, mentors, students, router, showMoney, toggleMoney]);

  const choose = (item: Item | undefined) => {
    if (!item) return;
    item.run();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 p-4 pt-[12vh]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-label="Search"
        className="w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-[0_20px_60px_rgba(0,0,0,0.18)]"
      >
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search size={18} className="text-muted" />
          <input
            autoFocus
            value={query}
            placeholder="Search pages, students, groups, mentors…"
            className="h-14 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint"
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, items.length - 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              }
              if (e.key === "Enter") choose(items[active]);
            }}
          />
          <Kbd>Esc</Kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {items.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">No results</li>}
          {items.map((item, i) => (
            <li key={item.id + item.hint}>
              <button
                onMouseMove={() => setActive(i)}
                onClick={() => choose(item)}
                className={cx(
                  "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left",
                  i === active && "bg-surface",
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  {item.id === "money" && <Eye size={15} className="text-muted" />}
                  <span className="truncate text-sm text-ink">{item.label}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-xs text-muted">
                  {item.hint}
                  {i === active && <CornerDownLeft size={13} />}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
