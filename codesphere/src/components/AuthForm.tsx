"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { validateLogin, validateRegister, type FieldErrors } from "@/lib/validation";
import { Notice, Spinner } from "./ui";

const COLORS = ["#8b5cf6", "#3b82f6", "#06b6d4", "#10b981", "#f59e0b", "#ec4899"];

function Field({ id, label, error, ...props }: { id: string; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} name={id} className="input" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-err` : undefined} {...props} />
      {error && <p id={`${id}-err`} className="mt-1 text-xs text-bad">{error}</p>}
    </div>
  );
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const rawNext = params.get("next") ?? "/dashboard";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/dashboard"; // block open redirects

  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(""); setInfo("");
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    const email = get("email").trim();
    const password = get("password");

    const v = mode === "login" ? validateLogin(email, password) : validateRegister(get("username"), email, password, get("confirm"));
    setErrors(v);
    if (Object.keys(v).length) return;

    setBusy(true);
    const supabase = createClient();

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) { setFormError(error.message === "Invalid login credentials" ? "Email or password is incorrect." : error.message); return; }
      router.push(next);
      router.refresh();
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { username: get("username"), avatar_color: COLORS[Math.floor(Math.random() * COLORS.length)] } },
    });
    setBusy(false);
    if (error) {
      setFormError(/already|registered/i.test(error.message) ? "An account with this email already exists. Try logging in." :
        /username|profiles|duplicate/i.test(error.message) ? "That username is taken. Pick another." : error.message);
      return;
    }
    if (data.session) { router.push(next); router.refresh(); }
    else setInfo("Account created. Check your email to confirm your address, then log in.");
  }

  const isLogin = mode === "login";
  return (
    <div className="mx-auto max-w-md py-16">
      <h1 className="text-2xl font-bold">{isLogin ? "Log in to CodeSphere" : "Create your account"}</h1>
      <p className="mt-1 text-sm text-muted">{isLogin ? "Welcome back. Pick up where you left off." : "Free. Save progress, keep a streak and earn achievements."}</p>

      {!isSupabaseConfigured && <div className="mt-6"><Notice tone="error">Supabase is not configured, so accounts are unavailable. Add your keys to .env.local (see README.md).</Notice></div>}

      <form onSubmit={onSubmit} noValidate className="card mt-6 space-y-4 p-6">
        {!isLogin && <Field id="username" label="Username" autoComplete="username" error={errors.username} />}
        <Field id="email" label="Email" type="email" autoComplete="email" error={errors.email} />
        <Field id="password" label="Password" type="password" autoComplete={isLogin ? "current-password" : "new-password"} error={errors.password} />
        {!isLogin && <Field id="confirm" label="Confirm password" type="password" autoComplete="new-password" error={errors.confirm} />}
        {formError && <Notice tone="error">{formError}</Notice>}
        {info && <Notice tone="success">{info}</Notice>}
        <button className="btn-primary w-full" disabled={busy || !isSupabaseConfigured}>
          {busy && <Spinner />} {isLogin ? "Log in" : "Create account"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-muted">
        {isLogin ? <>New here? <Link className="text-violet hover:underline" href="/register">Create an account</Link></>
                 : <>Already have an account? <Link className="text-violet hover:underline" href="/login">Log in</Link></>}
      </p>
    </div>
  );
}
