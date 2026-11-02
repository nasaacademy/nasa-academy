"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { LOCALES, type Locale } from "@/lib/i18n";
import type { Dictionary } from "./dictionaries";

const cx = (...c: (string | false)[]) => c.filter(Boolean).join(" ");

export function Header({ lang, nav }: { lang: Locale; nav: Dictionary["nav"] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = scrolled || open;
  const links = [
    ["#kurslar", nav.courses],
    ["#galereya", nav.gallery],
    ["#natijalar", nav.results],
    ["#aloqa", nav.contact],
  ] as const;

  return (
    <header
      className={cx(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        solid ? "bg-white/90 shadow-[0_1px_0_#ececec] backdrop-blur-md" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <a href="#top" className="flex shrink-0 items-center rounded-2xl bg-white px-3 py-2 shadow-sm">
          <Image src="/nasa_academy.svg" alt="NASA Academy" width={62} height={36} priority unoptimized className="h-8 w-auto" />
        </a>

        <nav className="hidden flex-1 items-center justify-center gap-1 md:flex">
          {links.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className={cx(
                "rounded-full px-4 py-2 text-[15px] font-medium",
                solid ? "text-ink hover:bg-surface" : "text-white/85 hover:bg-white/10 hover:text-white",
              )}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <LangSwitch lang={lang} solid={solid} />
          <a
            href="#aloqa"
            className="hidden h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_#f63d23] hover:bg-[#e2321a] sm:inline-flex"
          >
            {nav.cta}
          </a>
          <button
            aria-label={nav.menu}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className={cx(
              "inline-flex size-10 items-center justify-center rounded-full md:hidden",
              solid ? "text-ink hover:bg-surface" : "text-white hover:bg-white/10",
            )}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-white px-4 pt-2 pb-5 md:hidden">
          {links.map(([href, label]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="block rounded-2xl px-3 py-3 text-base font-medium text-ink hover:bg-surface"
            >
              {label}
            </a>
          ))}
          <a
            href="#aloqa"
            onClick={() => setOpen(false)}
            className="mt-3 flex h-12 items-center justify-center rounded-full bg-accent text-[15px] font-semibold text-white"
          >
            {nav.cta}
          </a>
        </nav>
      )}
    </header>
  );
}

function LangSwitch({ lang, solid }: { lang: Locale; solid: boolean }) {
  return (
    <div
      className={cx(
        "flex h-10 items-center rounded-full p-1 text-[13px] font-semibold",
        solid ? "bg-surface" : "bg-white/10 ring-1 ring-white/15",
      )}
    >
      {LOCALES.map((l) => (
        <Link
          key={l}
          href={`/${l}`}
          hrefLang={l}
          aria-current={l === lang ? "true" : undefined}
          className={cx(
            "flex h-8 min-w-9 items-center justify-center rounded-full px-2 uppercase",
            l === lang
              ? solid
                ? "bg-white text-primary shadow-sm"
                : "bg-white text-primary"
              : solid
                ? "text-muted hover:text-ink"
                : "text-white/75 hover:text-white",
          )}
        >
          {l}
        </Link>
      ))}
    </div>
  );
}
