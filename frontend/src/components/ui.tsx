"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { useData } from "./data-provider";
import { formatMoney } from "@/lib/format";
import { STATUS_BADGE, STATUS_COLORS } from "@/lib/status";
import type { PaymentStatus } from "@/lib/types";

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

// ─── Buttons ───────────────────────────────────────────────────────────────
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
};

export function Button({ variant = "secondary", size = "md", className, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap disabled:opacity-40",
        size === "md" ? "h-9 px-4 text-sm" : "h-7 px-3 text-[13px]",
        variant === "primary" && "bg-primary text-white hover:bg-primary/90",
        variant === "secondary" && "bg-surface text-ink hover:bg-line",
        variant === "ghost" && "text-ink hover:bg-surface",
        variant === "danger" && "bg-danger text-white hover:bg-danger/85",
        className,
      )}
    />
  );
}

export function IconButton({
  label,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      {...props}
      aria-label={label}
      title={label}
      className={cx(
        "inline-flex size-8 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-ink",
        className,
      )}
    />
  );
}

// ─── Form fields ───────────────────────────────────────────────────────────
const fieldBase =
  "w-full rounded-xl border border-line bg-white px-3 text-sm text-ink placeholder:text-faint outline-none focus:border-primary";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(fieldBase, "h-10", props.className)} />;
}

/**
 * Base for digit-only fields that re-format as you type (commas, dashes…).
 * `clean` turns whatever was typed or pasted into bare digits; `format` turns
 * digits into what is shown. The caret stays after the same digit.
 */
function DigitsInput({
  digits,
  onDigits,
  clean,
  format,
  placeholder,
  required,
  right,
  className,
}: {
  digits: string;
  onDigits: (digits: string) => void;
  clean: (raw: string) => string;
  format: (digits: string) => string;
  placeholder?: string;
  required?: boolean;
  right?: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  const display = format(digits);

  // After re-formatting, put the caret back after the same number of digits.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || caret.current === null || document.activeElement !== el) return;
    let seen = 0;
    let pos = 0;
    while (pos < display.length && seen < caret.current) {
      if (/\d/.test(display[pos])) seen++;
      pos++;
    }
    el.setSelectionRange(pos, pos);
    caret.current = null;
  }, [display]);

  return (
    <div className="relative">
      <input
        ref={ref}
        inputMode="numeric"
        autoComplete="off"
        required={required}
        placeholder={placeholder}
        value={display}
        onChange={(e) => {
          const el = e.target;
          const before = el.value.slice(0, el.selectionStart ?? el.value.length).replace(/\D/g, "").length;
          const next = clean(el.value);
          caret.current = Math.min(before, next.length);
          onDigits(next);
        }}
        className={cx(fieldBase, "h-10 tabular-nums", className)}
      />
      {right && (
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted">
          {right}
        </span>
      )}
    </div>
  );
}

const onlyDigits = (s: string) => s.replace(/\D/g, "");
const inWords = new Intl.NumberFormat("en-US", { notation: "compact", compactDisplay: "long", maximumFractionDigits: 2 });

/**
 * Money: commas as you type (5,000,000) plus the size spelled out ("5 million"),
 * so 500,000 vs 5,000,000 can't be mixed up. Works with plain digits ("5000000").
 */
export function MoneyInput({
  value,
  onChange,
  required,
}: {
  value: string;
  onChange: (digits: string) => void;
  required?: boolean;
}) {
  const digits = onlyDigits(value).replace(/^0+(?=\d)/, "");
  return (
    <DigitsInput
      digits={digits}
      onDigits={onChange}
      required={required}
      placeholder="0"
      clean={(raw) => onlyDigits(raw).replace(/^0+(?=\d)/, "").slice(0, 13)}
      format={(d) => (d ? Number(d).toLocaleString("en-US") : "")}
      right={Number(digits) >= 1000 && inWords.format(Number(digits))}
      className="pr-28"
    />
  );
}

/** Uzbek phone: 9 digits shown as 90-123-45-67. A pasted +998 prefix is dropped. Stores the formatted text. */
export function PhoneInput({ value, onChange }: { value: string; onChange: (phone: string) => void }) {
  const format = (d: string) =>
    [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join("-");
  return (
    <DigitsInput
      digits={onlyDigits(value)}
      onDigits={(d) => onChange(format(d))}
      placeholder="90-123-45-67"
      clean={(raw) => {
        const d = onlyDigits(raw);
        return (d.length > 9 && d.startsWith("998") ? d.slice(3) : d).slice(0, 9);
      }}
      format={format}
    />
  );
}

/** Whole percent, 0–100, with a % sign. */
export function PercentInput({ value, onChange }: { value: string; onChange: (digits: string) => void }) {
  return (
    <DigitsInput
      digits={onlyDigits(value)}
      onDigits={onChange}
      placeholder="0"
      clean={(raw) => {
        const d = onlyDigits(raw).replace(/^0+(?=\d)/, "").slice(0, 3);
        return d && Number(d) > 100 ? "100" : d;
      }}
      format={(d) => d}
      right="%"
      className="pr-8"
    />
  );
}

// ─── Toolbar controls (one compact row above lists) ────────────────────────
/** Compact search pill. Press / anywhere to focus it. */
export function SearchBox({
  value,
  onChange,
  placeholder = "Search",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative w-full sm:w-64">
      <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
      <input
        data-search
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 w-full rounded-full border border-line bg-white pr-9 pl-9 text-sm outline-none placeholder:text-faint focus:border-primary"
      />
      {value ? (
        <button
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-ink"
        >
          <X size={13} />
        </button>
      ) : (
        <Kbd className="absolute top-1/2 right-2.5 -translate-y-1/2">/</Kbd>
      )}
    </div>
  );
}

/**
 * Dropdown filter that looks like a button: outlined pill with a chevron.
 * Turns solid black when it's filtering, so an active filter is obvious.
 */
export function FilterSelect({
  value,
  onChange,
  children,
  active,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
  active?: boolean;
  className?: string;
}) {
  return (
    <div className={cx("relative shrink-0", className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ backgroundImage: "none" }}
        className={cx(
          "h-9 max-w-56 cursor-pointer truncate rounded-full border pr-8 pl-3.5 text-sm font-medium outline-none",
          active ? "border-primary bg-primary text-white" : "border-line bg-white text-ink hover:border-faint",
        )}
      >
        {children}
      </select>
      <ChevronDown
        size={14}
        className={cx(
          "pointer-events-none absolute top-1/2 right-3 -translate-y-1/2",
          active ? "text-white" : "text-muted",
        )}
      />
    </div>
  );
}

/** Small set of mutually exclusive options. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex h-9 shrink-0 items-center rounded-full border border-line p-0.5">
      {options.map(([v, label]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={cx(
            "h-full rounded-full px-3 text-sm",
            value === v ? "bg-primary font-medium text-white" : "text-muted hover:text-ink",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function Toolbar({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {children}
      {right && <div className="ml-auto text-[13px] text-muted">{right}</div>}
    </div>
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cx(fieldBase, "h-10 pr-8", props.className)} />;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...props} className={cx(fieldBase, "py-2.5", props.className)} />;
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cx("flex flex-col gap-1.5", className)}>
      <span className="text-[13px] font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  );
}

// ─── Display ───────────────────────────────────────────────────────────────
const compactMoney = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

/** Money that respects "Hide earnings". `compact` shows 1.2M instead of 1,200,000. */
export function Money({ value, className, compact }: { value: number; className?: string; compact?: boolean }) {
  const { showMoney } = useData();
  return (
    <span className={cx("tabular-nums", className)}>
      {!showMoney ? "••••••" : compact ? compactMoney.format(value) : formatMoney(value)}
    </span>
  );
}

export function StatusBadge({ status }: { status: PaymentStatus }) {
  const { bg, fg } = STATUS_BADGE[status];
  return (
    <span
      className="inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium capitalize"
      style={{ background: bg, color: fg }}
    >
      <span className="size-1.5 rounded-full" style={{ background: STATUS_COLORS[status] }} />
      {status}
    </span>
  );
}

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: "neutral" | "good" | "bad" | "warn";
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex h-6 items-center rounded-full px-2.5 text-xs font-medium",
        tone === "neutral" && "bg-surface text-ink",
        tone === "good" && "bg-good-bg text-good",
        tone === "bad" && "bg-bad-bg text-bad",
        tone === "warn" && "bg-warn-bg text-warn",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Avatar({ text }: { text: string }) {
  return (
    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-surface text-xs font-semibold text-ink">
      {text}
    </span>
  );
}

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cx(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-line px-1 font-sans text-[11px] text-muted",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.03em] text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-surface px-6 py-16 text-center">
      <p className="text-[15px] font-medium text-ink">{title}</p>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </div>
  );
}

// ─── Modal ─────────────────────────────────────────────────────────────────
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  width = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  width?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    panel.current?.querySelector<HTMLElement>("input, select, textarea")?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 p-4 sm:pt-[10vh]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cx("w-full rounded-3xl bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.15)]", width)}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-[-0.02em] text-ink">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
          <IconButton label="Close" onClick={onClose} className="-mt-1 -mr-2">
            <X size={18} />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return <p className="rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad">{message}</p>;
}
