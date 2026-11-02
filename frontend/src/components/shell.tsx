"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Eye, EyeOff, LogOut, Search } from "lucide-react";
import { useData } from "./data-provider";
import { CommandPalette } from "./command-palette";
import { isTyping } from "./hooks";
import { NAV } from "./nav";
import { Button, Kbd, cx } from "./ui";
import { supabase } from "@/lib/supabase/client";

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { me, loading, error, showMoney, toggleMoney } = useData();
  const [palette, setPalette] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      if (document.querySelector('[role="dialog"]')) return;

      const nav = NAV.find((n) => n.key === e.key);
      if (nav) router.push(nav.href);
      else if (e.key === "n") window.dispatchEvent(new Event("app:new"));
      else if (e.key === "h") toggleMoney();
      else if (e.key === "/") {
        const search = document.querySelector<HTMLInputElement>("[data-search]");
        if (search) {
          e.preventDefault();
          search.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, toggleMoney]);

  const signOut = async () => {
    await supabase().auth.signOut();
    router.replace("/login");
    router.refresh();
  };

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <div className="min-h-dvh bg-white lg:flex">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-sidebar-line bg-sidebar px-3 py-5 lg:flex">
        <Brand />
        <button
          onClick={() => setPalette(true)}
          className="mt-6 flex h-9 items-center gap-2 rounded-full bg-white px-3 text-sm text-muted ring-1 ring-sidebar-line hover:text-ink"
        >
          <Search size={15} />
          <span className="flex-1 text-left">Search</span>
          <Kbd className="border-transparent bg-sidebar">Ctrl K</Kbd>
        </button>

        <nav className="mt-4 flex flex-col gap-0.5">
          {NAV.map(({ href, label, icon: Icon, key }) => (
            <Link
              key={href}
              href={href}
              className={cx(
                "flex h-9 items-center gap-3 rounded-full px-3 text-sm",
                isActive(href) ? "bg-primary font-medium text-white" : "text-ink hover:bg-white",
              )}
            >
              <Icon size={16} strokeWidth={isActive(href) ? 2.2 : 1.8} />
              <span className="flex-1">{label}</span>
              <span className={cx("text-[11px]", isActive(href) ? "text-white/60" : "text-faint")}>
                {key}
              </span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-1">
          <button
            onClick={toggleMoney}
            className="flex h-9 items-center gap-3 rounded-full px-3 text-sm text-ink hover:bg-white"
          >
            {showMoney ? <EyeOff size={16} strokeWidth={1.8} /> : <Eye size={16} strokeWidth={1.8} />}
            <span className="flex-1 text-left">{showMoney ? "Hide earnings" : "Show earnings"}</span>
            <span className="text-[11px] text-faint">H</span>
          </button>
          <div className="mt-2 border-t border-sidebar-line px-3 pt-4">
            <p className="truncate text-[13px] text-ink">{me?.email ?? " "}</p>
            <p className="text-xs text-muted capitalize">{me?.role ?? " "}</p>
            <button
              onClick={signOut}
              className="mt-3 flex items-center gap-2 text-[13px] text-muted hover:text-ink"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Top bar (mobile / tablet) */}
      <div className="sticky top-0 z-30 border-b border-sidebar-line bg-sidebar lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Brand />
          <div className="flex items-center gap-1">
            <button
              aria-label="Search"
              onClick={() => setPalette(true)}
              className="inline-flex size-9 items-center justify-center rounded-full hover:bg-white"
            >
              <Search size={18} />
            </button>
            <button
              aria-label={showMoney ? "Hide earnings" : "Show earnings"}
              onClick={toggleMoney}
              className="inline-flex size-9 items-center justify-center rounded-full hover:bg-white"
            >
              {showMoney ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            <button
              aria-label="Sign out"
              onClick={signOut}
              className="inline-flex size-9 items-center justify-center rounded-full hover:bg-white"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-4 pb-3">
          {NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cx(
                "flex h-8 shrink-0 items-center rounded-full px-3.5 text-sm",
                isActive(href) ? "bg-primary font-medium text-white" : "bg-white text-ink",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>

      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-6xl">
          {error ? (
            <Problem title="Couldn't load data" detail={error} />
          ) : !loading && me && !me.role ? (
            <Problem
              title="No access yet"
              detail={`${me.email} is not on the access list. Ask the owner to add you on the Access page.`}
              action={<Button onClick={signOut}>Sign out</Button>}
            />
          ) : (
            <>
              {/* Keep the page mounted while data loads so Next.js can prerender
                  and validate it for instant navigation; just hide it. */}
              {loading && <div className="h-8 w-40 rounded-full bg-surface" aria-label="Loading" />}
              <div hidden={loading}>{children}</div>
            </>
          )}
        </div>
      </main>

      {palette && <CommandPalette onClose={() => setPalette(false)} />}
    </div>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-2.5 px-1">
      <Image src="/nasa_academy.svg" alt="NASA" width={55} height={32} priority unoptimized className="h-8 w-auto" />
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-[-0.01em] text-primary">Academy</span>
        <span className="block text-[11px] text-muted">Learning Center</span>
      </span>
    </Link>
  );
}

function Problem({ title, detail, action }: { title: string; detail: string; action?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl bg-surface p-8 text-center">
      <p className="text-lg font-semibold text-ink">{title}</p>
      <p className="mt-2 text-sm text-muted">{detail}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
