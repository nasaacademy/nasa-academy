"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { LOCALES, type Locale } from "@/lib/i18n";
import type { Dictionary } from "./dictionaries";

const cx = (...c: (string | false)[]) => c.filter(Boolean).join(" ");

export function Header({ lang, nav }: { lang: Locale; nav: Dictionary["nav"] }) {
  const [open, setOpen] = useState(false);
  const links = [
    ["#biz", nav.about],
    ["#kurslar", nav.courses],
    ["#galereya", nav.gallery],
    ["#aloqa", nav.contact],
  ] as const;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:px-8">
        <a href="#top" className="flex shrink-0 items-center gap-2.5 rounded-lg">
          <Image src="/nasa_academy.svg" alt="NASA" width={55} height={32} priority unoptimized className="h-8 w-auto" />
          <span className="text-sm font-semibold tracking-[-0.01em] text-ink">Academy</span>
        </a>

        <nav className="hidden flex-1 items-center justify-center gap-1 md:flex">
          {links.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="flex h-10 items-center rounded-xl px-3.5 text-[15px] text-muted hover:bg-surface hover:text-ink"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <LangSwitch lang={lang} />
          <a
            href="#aloqa"
            className="hidden h-10 items-center rounded-xl bg-primary px-4 text-sm font-medium text-white hover:bg-primary/90 sm:inline-flex"
          >
            {nav.cta}
          </a>
          <button
            aria-label={nav.menu}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex size-11 items-center justify-center rounded-xl text-ink hover:bg-surface md:hidden"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-white px-5 pt-2 pb-5 md:hidden">
          {links.map(([href, label]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="flex h-12 items-center rounded-xl px-3 text-base text-ink hover:bg-surface"
            >
              {label}
            </a>
          ))}
          <a
            href="#aloqa"
            onClick={() => setOpen(false)}
            className="mt-3 flex h-12 items-center justify-center rounded-xl bg-primary text-[15px] font-medium text-white"
          >
            {nav.cta}
          </a>
        </nav>
      )}
    </header>
  );
}

function LangSwitch({ lang }: { lang: Locale }) {
  return (
    <div className="flex h-10 items-center rounded-xl bg-surface p-1 text-[13px] font-medium">
      {LOCALES.map((l) => (
        <Link
          key={l}
          href={`/${l}`}
          hrefLang={l}
          aria-current={l === lang ? "true" : undefined}
          className={cx(
            "flex h-full min-w-10 items-center justify-center rounded-lg px-2 uppercase",
            l === lang ? "bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.08)]" : "text-muted hover:text-ink",
          )}
        >
          {l}
        </Link>
      ))}
    </div>
  );
}
