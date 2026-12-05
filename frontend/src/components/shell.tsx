"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Eye, EyeOff, Keyboard, LogOut, Search } from "lucide-react";
import { useData } from "./data-provider";
import { CommandPalette } from "./command-palette";
import { isTyping } from "./hooks";
import { NAV } from "./nav";
import { Button, IconButton, Kbd, Modal, cx } from "./ui";
import { supabase } from "@/lib/supabase/client";

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { me, loading, error, showMoney, toggleMoney } = useData();
  const [palette, setPalette] = useState(false);
  const [help, setHelp] = useState(false);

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
      else if (e.key === "?") setHelp(true);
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
  const MoneyIcon = showMoney ? EyeOff : Eye;

  return (
    <div className="min-h-dvh bg-white lg:flex">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-sidebar-line bg-sidebar px-4 py-6 lg:flex">
        <Brand />
        <button
          onClick={() => setPalette(true)}
          className="mt-8 flex h-10 items-center gap-2.5 rounded-xl border border-line bg-white px-3 text-sm text-muted hover:border-faint"
        >
          <Search size={16} />
          <span className="flex-1 text-left">Search</span>
          <Kbd>Ctrl K</Kbd>
        </button>

        <nav className="mt-6 flex flex-col gap-1" aria-label="Main">
          {NAV.map(({ href, label, icon: Icon, key }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "group flex h-10 items-center gap-3 rounded-xl px-3 text-sm",
                  active
                    ? "bg-white font-medium text-ink shadow-[0_0_0_1px_var(--color-line)]"
                    : "text-muted hover:bg-black/[0.04] hover:text-ink",
                )}
              >
                <Icon size={18} strokeWidth={1.8} className={active ? "text-primary" : undefined} />
                <span className="flex-1">{label}</span>
                <Kbd className="invisible group-hover:visible group-focus-visible:visible">{key}</Kbd>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-1">
          <SideButton onClick={toggleMoney} shortcut="H">
            <MoneyIcon size={18} strokeWidth={1.8} />
            {showMoney ? "Hide earnings" : "Show earnings"}
          </SideButton>
          <SideButton onClick={() => setHelp(true)} shortcut="?">
            <Keyboard size={18} strokeWidth={1.8} />
            Shortcuts
          </SideButton>

          <div className="mt-3 flex items-center gap-3 border-t border-line pt-4 pl-1">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary uppercase">
              {me?.email?.[0] ?? ""}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-ink">{me?.email ?? " "}</p>
              <p className="text-xs text-muted capitalize">{me?.role ?? " "}</p>
            </div>
            <IconButton label="Sign out" onClick={signOut}>
              <LogOut size={17} />
            </IconButton>
          </div>
        </div>
      </aside>

      {/* Top bar (mobile / tablet) */}
      <div className="sticky top-0 z-30 border-b border-line bg-white lg:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <Brand />
          <div className="flex items-center">
            <IconButton label="Search" onClick={() => setPalette(true)}>
              <Search size={19} />
            </IconButton>
            <IconButton label={showMoney ? "Hide earnings" : "Show earnings"} onClick={toggleMoney}>
              <MoneyIcon size={19} />
            </IconButton>
            <IconButton label="Sign out" onClick={signOut}>
              <LogOut size={19} />
            </IconButton>
          </div>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-4 pb-3" aria-label="Main">
          {NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cx(
                "flex h-10 shrink-0 items-center rounded-xl px-4 text-sm",
                isActive(href) ? "bg-surface font-medium text-ink" : "text-muted",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>

      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-14 lg:py-14">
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
              {loading && <div className="h-8 w-40 rounded-xl bg-surface" aria-label="Loading" />}
              <div hidden={loading}>{children}</div>
            </>
          )}
        </div>
      </main>

      {palette && <CommandPalette onClose={() => setPalette(false)} />}
      <Modal open={help} onClose={() => setHelp(false)} title="Keyboard shortcuts" width="max-w-md">
        <dl className="divide-y divide-line">
          {[
            ...NAV.map((n) => [n.label, n.key]),
            ["Search everything", "Ctrl K"],
            ["Search this page", "/"],
            ["Add new", "N"],
            [showMoney ? "Hide earnings" : "Show earnings", "H"],
            ["Close a window", "Esc"],
          ].map(([label, key]) => (
            <div key={label} className="flex h-11 items-center justify-between">
              <dt className="text-sm text-ink">{label}</dt>
              <dd>
                <Kbd>{key}</Kbd>
              </dd>
            </div>
          ))}
        </dl>
      </Modal>
    </div>
  );
}

function SideButton({
  onClick,
  shortcut,
  children,
}: {
  onClick: () => void;
  shortcut: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="group flex h-10 items-center gap-3 rounded-xl px-3 text-left text-sm text-muted hover:bg-black/[0.04] hover:text-ink"
    >
      {children}
      <Kbd className="invisible ml-auto group-hover:visible group-focus-visible:visible">{shortcut}</Kbd>
    </button>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-2.5 rounded-lg px-1">
      <Image src="/nasa_academy.svg" alt="NASA" width={55} height={32} priority unoptimized className="h-8 w-auto" />
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-[-0.01em] text-ink">Academy</span>
        <span className="block text-[11px] text-muted">Learning Center</span>
      </span>
    </Link>
  );
}

function Problem({ title, detail, action }: { title: string; detail: string; action?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-line p-8 text-center">
      <p className="text-lg font-semibold text-ink">{title}</p>
      <p className="mt-2 text-sm text-muted">{detail}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
