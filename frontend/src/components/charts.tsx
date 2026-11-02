"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cx } from "./ui";

/*
 * Small hand-built SVG charts. No animation, no library.
 * Status colors validated with the dataviz palette checker (light surface #fff).
 */
export { STATUS_COLORS } from "@/lib/status";

export const TRACK = "#ececec";

// ─── Card + legend ─────────────────────────────────────────────────────────
export function ChartCard({
  title,
  subtitle,
  action,
  href,
  children,
  className,
}: {
  title: string;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  /** Shows a round ↗ button that opens the full page. */
  href?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cx("flex flex-col rounded-3xl border border-line bg-white p-6", className)}>
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-[-0.01em]">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {action}
          {href && (
            <Link
              href={href}
              aria-label={`Open ${title}`}
              className="inline-flex size-9 items-center justify-center rounded-full border border-line text-ink hover:border-ink"
            >
              <ArrowUpRight size={16} />
            </Link>
          )}
        </div>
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

// ─── Donut ─────────────────────────────────────────────────────────────────
export type Slice = { key: string; label: string; value: number; color: string; tip: React.ReactNode };

function polar(cx: number, cy: number, r: number, a: number) {
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
}

function sector(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = polar(cx, cy, r1, a0);
  const [x1, y1] = polar(cx, cy, r1, a1);
  const [x2, y2] = polar(cx, cy, r0, a1);
  const [x3, y3] = polar(cx, cy, r0, a0);
  return `M${x0},${y0} A${r1},${r1} 0 ${large} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${large} 0 ${x3},${y3} Z`;
}

export function Donut({
  slices,
  center,
  centerLabel,
  size = 200,
}: {
  slices: Slice[];
  center: React.ReactNode;
  centerLabel: string;
  size?: number;
}) {
  const { box, tip, show, hide } = useTip();
  const [active, setActive] = useState<string | null>(null);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const c = size / 2;
  const r1 = c - 2;
  const r0 = r1 - 26;
  const visible = slices.filter((s) => s.value > 0);
  const gap = visible.length > 1 ? 2 / r1 : 0; // 2px surface gap between slices
  const starts = visible.map((_, i) =>
    visible.slice(0, i).reduce((a, s) => a + (s.value / total) * Math.PI * 2, 0),
  );

  return (
    <div ref={box} className="relative mx-auto" style={{ width: size, height: size }}>
      <svg width={size} height={size} role="img" aria-label={centerLabel}>
        {total === 0 && <circle cx={c} cy={c} r={(r0 + r1) / 2} fill="none" stroke={TRACK} strokeWidth={r1 - r0} />}
        {visible.map((s, i) => {
          const sweep = (s.value / total) * Math.PI * 2;
          const a0 = starts[i] + gap / 2;
          const a1 = starts[i] + sweep - gap / 2;
          const dim = active && active !== s.key;
          const common = {
            fill: s.color,
            opacity: dim ? 0.35 : 1,
            onMouseMove: (e: React.MouseEvent) => {
              setActive(s.key);
              show(e, s.tip);
            },
            onMouseLeave: () => {
              setActive(null);
              hide();
            },
          };
          return sweep >= Math.PI * 2 - 1e-6 ? (
            <path
              key={s.key}
              {...common}
              fillRule="evenodd"
              d={`M${c - r1},${c} a${r1},${r1} 0 1,0 ${r1 * 2},0 a${r1},${r1} 0 1,0 ${-r1 * 2},0 M${c - r0},${c} a${r0},${r0} 0 1,0 ${r0 * 2},0 a${r0},${r0} 0 1,0 ${-r0 * 2},0`}
            />
          ) : (
            <path key={s.key} {...common} d={sector(c, c, r0, r1, a0, a1)} />
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[28px] leading-none font-semibold tracking-[-0.03em]">{center}</span>
        <span className="mt-1 text-xs text-muted">{centerLabel}</span>
      </div>
      <TipBox tip={tip} />
    </div>
  );
}

// ─── Progress bars (value of a total, per row) ─────────────────────────────
export type ProgressRow = {
  key: string;
  label: string;
  value: number;
  total: number;
  right: React.ReactNode;
  tip: React.ReactNode;
};

export function ProgressBars({ rows, color }: { rows: ProgressRow[]; color: string }) {
  const { box, tip, show, hide } = useTip();
  const max = Math.max(1, ...rows.map((r) => r.total));
  return (
    <div ref={box} className="relative flex flex-col">
      {rows.map((r) => (
        <div
          key={r.key}
          className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 py-1.75 sm:grid-cols-[minmax(0,11rem)_1fr_auto]"
          onMouseMove={(e) => show(e, r.tip)}
          onMouseLeave={hide}
        >
          <span className="truncate text-[13px]">{r.label}</span>
          <div className="relative h-2.5">
            {/* Track = full monthly price list for the group; fill = collected. */}
            <div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ width: `${(r.total / max) * 100}%`, background: TRACK }}
            />
            <div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ width: `${(r.value / max) * 100}%`, background: color }}
            />
          </div>
          <span className="min-w-14 text-right text-[13px] text-muted tabular-nums">{r.right}</span>
        </div>
      ))}
      <TipBox tip={tip} />
    </div>
  );
}

// ─── Waterfall (running total: in, out, out… = result) ─────────────────────
export type WaterfallBar = {
  key: string;
  label: string;
  /** Running total where the bar starts and ends; a total bar starts at 0. */
  from: number;
  to: number;
  /** Optional hatched extension above `to` (e.g. money still to come in). */
  ghost?: number;
  color: string;
  value: React.ReactNode;
  tip: React.ReactNode;
};

const HATCH = `repeating-linear-gradient(135deg, ${TRACK} 0 4px, #f8f8f8 4px 8px)`;

export function Waterfall({ bars, height = 240 }: { bars: WaterfallBar[]; height?: number }) {
  const { box, tip, show, hide } = useTip();
  const [active, setActive] = useState<string | null>(null);
  const points = bars.flatMap((b) => [b.from, b.to, b.ghost ?? b.to, 0]);
  const lo = Math.min(...points);
  const hi = Math.max(...points);
  const span = hi - lo || 1;
  const y = (v: number) => ((v - lo) / span) * 100; // % from the bottom

  return (
    <div ref={box} className="relative">
      <div className="relative" style={{ height }}>
        {/* Zero line */}
        <div className="absolute inset-x-0 h-px bg-line" style={{ bottom: `${y(0)}%` }} />
        <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}>
          {bars.map((b, i) => {
            const bottom = y(Math.min(b.from, b.to));
            const top = Math.max(b.to, b.from, b.ghost ?? b.to);
            const dim = active && active !== b.key;
            return (
              <div
                key={b.key}
                className="relative h-full"
                onMouseMove={(e) => {
                  setActive(b.key);
                  show(e, b.tip);
                }}
                onMouseLeave={() => {
                  setActive(null);
                  hide();
                }}
              >
                {/* Dashed connector carrying the running total into the next bar. */}
                {i < bars.length - 1 && (
                  <div
                    className="absolute border-t border-dashed border-faint"
                    style={{ bottom: `${y(b.to)}%`, left: "74%", width: "52%" }}
                  />
                )}
                {b.ghost != null && b.ghost > b.to && (
                  <div
                    className="absolute inset-x-[26%] rounded-t-[4px]"
                    style={{
                      bottom: `calc(${y(b.to)}% + 2px)`,
                      height: `calc(${y(b.ghost) - y(b.to)}% - 2px)`,
                      background: HATCH,
                      opacity: dim ? 0.35 : 1,
                    }}
                  />
                )}
                <div
                  className="absolute inset-x-[26%] rounded-[4px]"
                  style={{
                    bottom: `${bottom}%`,
                    height: `max(${Math.abs(y(b.to) - y(b.from))}%, 2px)`,
                    background: b.color,
                    opacity: dim ? 0.35 : 1,
                  }}
                />
                <span
                  className="absolute inset-x-0 text-center text-[13px] font-semibold tabular-nums"
                  style={{ bottom: `calc(${y(top)}% + 6px)` }}
                >
                  {b.value}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-3 grid" style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}>
        {bars.map((b) => (
          <span key={b.key} className="truncate px-1 text-center text-[13px] text-muted">
            {b.label}
          </span>
        ))}
      </div>
      <TipBox tip={tip} />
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
              className={cx("flex flex-col items-center rounded-2xl px-1 pt-2 pb-2.5", c.selected ? "bg-surface" : "hover:bg-surface/60")}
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
