"use client";

import { useCallback, useEffect, useState } from "react";

/** Runs `handler` when the user presses N (wired up in the shell). */
export function useNewShortcut(handler: () => void) {
  useEffect(() => {
    window.addEventListener("app:new", handler);
    return () => window.removeEventListener("app:new", handler);
  }, [handler]);
}

/** Busy + error state for a form submit. */
export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  return { busy, error, setError, run };
}

/** Modal state holding the record being edited (null = create). */
export function useEditor<T>() {
  const [open, setOpen] = useState(false);
  const [record, setRecord] = useState<T | null>(null);
  const create = useCallback(() => {
    setRecord(null);
    setOpen(true);
  }, []);
  const edit = useCallback((r: T) => {
    setRecord(r);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  return { open, record, create, edit, close };
}

export function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
}
