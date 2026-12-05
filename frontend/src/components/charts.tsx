"use client";

import { useRef, useState } from "react";
import { cx } from "./ui";

/*
 * Small hand-built SVG charts. No animation, no library.
 */


// ─── Card + legend ─────────────────────────────────────────────────────────
export function ChartCard({
  title,
  subtitle,
  action,
  children,
  className,
}: {
  title: string;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cx("flex flex-col rounded-2xl border border-line bg-white p-6", className)}>
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-[-0.01em]">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-3">{action}</div>}
      </header>
      {children}
    </section>
  );
}

export function Swatch({ color, round }: { color: string; round?: boolean }) {
  return (
    <span
      className={cx("inline-block size-2.5 shrink-0", round ? "rounded-full" : "rounded-[3px]")}
      style={{ background: color }}
    />
  );
}

// ─── Tooltip ───────────────────────────────────────────────────────────────
type Tip = { x: number; y: number; content: React.ReactNode } | null;

function useTip() {
  const box = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip>(null);
  const show = (e: React.MouseEvent, content: React.ReactNode) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setTip({ x: e.clientX - r.left, y: e.clientY - r.top, content });
  };
  const hide = () => setTip(null);
  return { box, tip, show, hide };
}

function TipBox({ tip }: { tip: Tip }) {
  if (!tip) return null;
  return (
    <div
      className="pointer-events-none absolute z-10 min-w-36 -translate-x-1/2 -translate-y-[calc(100%+12px)] rounded-xl bg-ink px-3 py-2 text-xs whitespace-nowrap text-white shadow-lg"
      style={{ left: tip.x, top: tip.y }}
    >
      {tip.content}
    </div>
  );
}

export function TipRow({ color, label, value }: { color?: string; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-0.5">
      <span className="flex items-center gap-1.5 text-white/70">
        {color && <Swatch color={color} round />}
        {label}
      </span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  );
}

// ─── Stacked columns (one column per period, segments per category) ────────
export type StackColumn = {
  key: string;
  label: string;
  segments: { key: string; value: number; color: string }[];
  total: React.ReactNode;
  tip: React.ReactNode;
  selected?: boolean;
  onClick?: () => void;
};

export function StackedColumns({ columns, height = 200 }: { columns: StackColumn[]; height?: number }) {
  const { box, tip, show, hide } = useTip();
  const sum = (c: StackColumn) => c.segments.reduce((s, x) => s + x.value, 0);
  const max = Math.max(1, ...columns.map(sum));

  return (
    <div ref={box} className="relative">
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
        {columns.map((c) => {
          const total = sum(c);
          const shown = c.segments.filter((s) => s.value > 0);
          return (
            <button
              type="button"
              key={c.key}
              onClick={c.onClick}
              onMouseMove={(e) => show(e, c.tip)}
              onMouseLeave={hide}
              className={cx("flex flex-col items-center rounded-xl px-1 pt-2 pb-2.5", c.selected ? "bg-surface" : "hover:bg-surface/60")}
            >
              <div className="relative flex w-full flex-col justify-end" style={{ height }}>
                <span className="mb-1.5 text-center text-xs font-semibold tabular-nums">{total > 0 ? c.total : ""}</span>
                <div
                  className="mx-auto flex w-full max-w-11 flex-col-reverse gap-0.5 overflow-hidden rounded-t-[4px]"
                  style={{ height: `${(total / max) * 85}%` }}
                >
                  {shown.map((s) => (
                    <div key={s.key} className="min-h-0.5" style={{ flex: `${s.value} 1 0`, background: s.color }} />
                  ))}
                </div>
                <div className="h-px w-full bg-line" />
              </div>
              <span className={cx("mt-2 text-[13px]", c.selected ? "font-semibold text-ink" : "text-muted")}>{c.label}</span>
            </button>
          );
        })}
      </div>
      <TipBox tip={tip} />
    </div>
  );
}
