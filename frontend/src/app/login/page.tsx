"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Field, FormError, Input } from "@/components/ui";
import { useSubmit } from "@/components/hooks";
import { supabase } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const { busy, error, run } = useSubmit();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    run(async () => {
      const auth = supabase().auth;
      if (mode === "signin") {
        const { error } = await auth.signInWithPassword({ email, password });
        if (error?.code === "email_not_confirmed") {
          throw new Error("Confirm your email first — open the link we sent you, then sign in.");
        }
        if (error) throw error;
      } else {
        const { data, error } = await auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) throw error;
        // No session means the project requires email confirmation.
        if (!data.session) {
          setNotice(`We sent a confirmation link to ${email}. Open it to finish signing in.`);
          setMode("signin");
          return;
        }
      }
      router.replace("/admin");
      router.refresh();
    });
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-white px-4">
      <div className="w-full max-w-sm">
        <Image src="/nasa_academy.svg" alt="NASA Academy" width={83} height={48} priority unoptimized className="h-12 w-auto" />
        <h1 className="mt-6 text-[32px] leading-tight font-semibold tracking-[-0.03em] text-ink">
          {mode === "signin" ? "Welcome back" : "Create account"}
        </h1>
        <p className="mt-1 text-[15px] text-muted">NASA Academy learning center dashboard.</p>

        <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
          <Field label="Email">
            <Input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Password">
            <Input
              type="password"
              required
              minLength={6}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          {notice && <p className="rounded-xl bg-good-bg px-3 py-2 text-sm text-good">{notice}</p>}
          <FormError message={error} />
          <Button variant="primary" disabled={busy} className="mt-2 h-10">
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          {mode === "signin" ? "First time here?" : "Already have an account?"}{" "}
          <button
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="font-medium text-ink underline underline-offset-4"
          >
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
        <p className="mt-2 text-center text-xs text-faint">
          Your email must be on the access list to see any data.
        </p>
      </div>
    </main>
  );
}
