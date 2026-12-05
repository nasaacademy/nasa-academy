import { ArrowRight } from "lucide-react";
import type { Dictionary } from "./dictionaries";

export function Hero({ t }: { t: Dictionary["hero"] }) {
  const [before, highlight, after] = t.title;
  return (
    <section id="top" className="mx-auto max-w-6xl px-5 pt-20 pb-24 sm:px-8 lg:pt-28 lg:pb-32">
      <div className="max-w-3xl">
        <p className="inline-flex items-center gap-2 text-sm text-muted">
          <span className="size-2 rounded-full bg-primary" />
          {t.badge}
        </p>

        <h1 className="mt-6 text-[2.5rem] leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-ink sm:text-6xl">
          {before}
          <span className="text-primary">{highlight}</span>
          {after}
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-muted">{t.subtitle}</p>

        <div className="mt-10 flex flex-wrap gap-3">
          <a
            href="#aloqa"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-[15px] font-medium text-white hover:bg-primary/90"
          >
            {t.primary}
            <ArrowRight size={18} />
          </a>
          <a
            href="#kurslar"
            className="inline-flex h-12 items-center rounded-xl border border-line px-6 text-[15px] font-medium text-ink hover:bg-surface"
          >
            {t.secondary}
          </a>
        </div>
      </div>

      {/* Key figures: one row, hairlines between, like the dashboard. */}
      <dl className="mt-16 grid grid-cols-3 rounded-2xl border border-line lg:mt-20">
        {t.stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse justify-end gap-1.5 p-5 not-last:border-r not-last:border-line sm:p-7">
            <dt className="text-sm leading-snug text-muted">{s.label}</dt>
            <dd className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
