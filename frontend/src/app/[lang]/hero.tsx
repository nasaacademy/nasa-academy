import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import { COURSE_ICONS } from "./course-icons";
import type { Dictionary } from "./dictionaries";
import { COURSES } from "./site";

export function Hero({ t }: { t: Dictionary["hero"] }) {
  const [before, highlight, after] = t.title;
  return (
    <section id="top" className="relative isolate overflow-hidden rounded-b-[2.5rem] bg-[#031d3a] text-white sm:rounded-b-[3.5rem]">
      {/* Sky: deep blue glow, stars, and the red orbit from the logo. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 55% at 72% 38%, #1d6fc2 0%, #08539e 38%, transparent 75%), radial-gradient(40% 40% at 8% 100%, rgba(246,61,35,0.22) 0%, transparent 70%)",
        }}
      />
      <div aria-hidden className="stars absolute inset-0 -z-10 animate-[twinkle_6s_ease-in-out_infinite] opacity-70" />
      <div aria-hidden className="stars absolute inset-0 -z-10 scale-150 rotate-12 animate-[twinkle_9s_ease-in-out_infinite_2s] opacity-40" />

      <div className="mx-auto grid min-h-[100svh] max-w-7xl items-center gap-12 px-4 pt-28 pb-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-8 lg:pt-32">
        <div className="relative z-10 max-w-2xl">
          <p className="inline-flex animate-[rise_.7s_ease-out_both] items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white/90 ring-1 ring-white/15 backdrop-blur">
            <Sparkles size={15} className="text-accent" />
            {t.badge}
          </p>

          <h1
            className="mt-6 animate-[rise_.8s_ease-out_both] font-display text-[2.4rem] leading-[1.08] font-semibold tracking-[-0.02em] sm:text-5xl xl:text-[3.75rem]"
            style={{ animationDelay: "80ms" }}
          >
            {before}
            <span className="relative inline-block whitespace-nowrap text-accent">
              {highlight}
              <svg
                aria-hidden
                viewBox="0 0 200 20"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-3 w-full text-accent/70"
              >
                <path d="M2 15 C 50 2, 150 2, 198 12" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
            {after}
          </h1>

          <p
            className="mt-7 max-w-xl animate-[rise_.8s_ease-out_both] text-lg leading-relaxed text-white/75 sm:text-xl"
            style={{ animationDelay: "160ms" }}
          >
            {t.subtitle}
          </p>

          <div className="mt-9 flex animate-[rise_.8s_ease-out_both] flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
            <a
              href="#aloqa"
              className="group inline-flex h-14 items-center gap-2 rounded-full bg-accent px-7 text-base font-semibold text-white shadow-[0_16px_40px_-12px_#f63d23] hover:bg-[#e2321a]"
            >
              {t.primary}
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#kurslar"
              className="inline-flex h-14 items-center rounded-full bg-white/10 px-7 text-base font-semibold text-white ring-1 ring-white/25 backdrop-blur hover:bg-white/15"
            >
              {t.secondary}
            </a>
          </div>

          <dl
            className="mt-12 grid max-w-xl animate-[rise_.8s_ease-out_both] grid-cols-3 gap-3"
            style={{ animationDelay: "320ms" }}
          >
            {t.stats.map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/[0.07] px-4 py-4 ring-1 ring-white/10 backdrop-blur">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="block font-display text-2xl font-semibold sm:text-3xl">{s.value}</span>
                  <span className="mt-1 block text-[13px] leading-snug text-white/65">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <Orbits labels={t.orbit} />
      </div>
    </section>
  );
}

/** The center as a planet, with its subjects orbiting it. */
function Orbits({ labels }: { labels: string[] }) {
  const items = COURSES.map((c, i) => ({ key: c.key, label: labels[i], Icon: COURSE_ICONS[c.key] }));
  const inner = items.filter((_, i) => i % 2 === 0);
  const outer = items.filter((_, i) => i % 2 === 1);

  return (
    <div
      aria-hidden
      className="relative mx-auto aspect-square w-full max-w-[280px] animate-[rise_1s_ease-out_both] sm:max-w-[440px] lg:max-w-[560px]"
      style={{ animationDelay: "200ms" }}
    >
      {/* Tilted red orbit, like the swoosh in the logo. */}
      <div className="absolute inset-[-6%] animate-[orbit_70s_linear_infinite]">
        <svg viewBox="0 0 100 100" className="size-full -rotate-[28deg] overflow-visible">
          <ellipse cx="50" cy="50" rx="50" ry="21" fill="none" stroke="#f63d23" strokeWidth="0.7" opacity="0.85" />
          <circle cx="100" cy="50" r="1.8" fill="#f63d23" />
          <circle cx="100" cy="50" r="4" fill="#f63d23" opacity="0.25" />
        </svg>
      </div>

      <Ring size="66%" duration={48} items={inner} offset={20} />
      <Ring size="100%" duration={72} items={outer} offset={65} reverse />

      {/* Planet */}
      <div className="absolute inset-[34%] animate-[float_7s_ease-in-out_infinite]">
        <div className="absolute inset-[-30%] rounded-full bg-[#2a86e8]/30 blur-3xl" />
        <div className="relative flex size-full items-center justify-center rounded-full bg-white shadow-[0_0_0_10px_rgba(255,255,255,0.08),0_0_0_22px_rgba(255,255,255,0.04),0_30px_80px_-10px_rgba(0,0,0,0.5)]">
          <Image src="/nasa_academy.svg" alt="" width={120} height={70} unoptimized className="w-[66%]" />
        </div>
      </div>
    </div>
  );
}

function Ring({
  size,
  duration,
  items,
  offset,
  reverse,
}: {
  size: string;
  duration: number;
  items: { key: string; label: string; Icon: React.ComponentType<{ size?: number }> }[];
  offset: number;
  reverse?: boolean;
}) {
  const spin = `${reverse ? "orbit-back" : "orbit"} ${duration}s linear infinite`;
  const counter = `${reverse ? "orbit" : "orbit-back"} ${duration}s linear infinite`;
  return (
    <div
      className="absolute top-1/2 left-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/20"
      style={{ width: size, animation: spin }}
    >
      {items.map(({ key, label, Icon }, i) => {
        const a = ((offset + (360 / items.length) * i) * Math.PI) / 180;
        return (
          <span
            key={key}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${50 + 50 * Math.cos(a)}%`, top: `${50 + 50 * Math.sin(a)}%` }}
          >
            {/* Counter-spin keeps the label upright. */}
            <span
              className="flex items-center gap-1.5 rounded-full bg-[#0b3566]/80 py-1.5 pr-3 pl-1.5 text-xs font-semibold whitespace-nowrap text-white shadow-lg ring-1 ring-white/20 backdrop-blur sm:text-sm"
              style={{ animation: counter }}
            >
              <span className="flex size-6 items-center justify-center rounded-full bg-white text-primary sm:size-7">
                <Icon size={14} />
              </span>
              {label}
            </span>
          </span>
        );
      })}
    </div>
  );
}
