"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isSignup = mode === "signup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const confirmationError = searchParams.get("error") === "confirmation"
    ? "That confirmation link could not be verified. Please sign in or request a new account."
    : "";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);

    try {
      const supabase = createClient();
      if (isSignup) {
        const { data, error: signupError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (signupError) {
          setError(signupError.message);
        } else if (data.session) {
          router.replace("/");
          router.refresh();
        } else {
          setNotice("Check your email for a confirmation link to finish creating your account.");
        }
      } else {
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (loginError) {
          setError(loginError.message);
        } else {
          router.replace("/");
          router.refresh();
        }
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="auth-card">
      <Link className="brand auth-brand" href="/login" aria-label="Pennywise sign in">
        <span className="brand-mark">p</span>
        <span className="brand-name">pennywise<span>.</span></span>
      </Link>
      <p className="eyebrow">{isSignup ? "YOUR MONEY, ORGANIZED" : "WELCOME BACK"}</p>
      <h1>{isSignup ? "Create your account" : "Sign in to Pennywise"}</h1>
      <p className="auth-description">
        {isSignup
          ? "Create a private workspace to manage your money."
          : "Sign in to see your personal finance workspace."}
      </p>

      {!isSupabaseConfigured() && (
        <p className="auth-message auth-config-warning" role="alert">
          Account access is not configured yet. Add your Supabase URL and publishable key, then apply the finance data migration.
        </p>
      )}

      <form className="auth-form" onSubmit={submit}>
        <label htmlFor="auth-email">Email address</label>
        <input
          autoComplete="email"
          id="auth-email"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
        <label htmlFor="auth-password">Password</label>
        <input
          autoComplete={isSignup ? "new-password" : "current-password"}
          id="auth-password"
          minLength={8}
          name="password"
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
        {(error || confirmationError) && (
          <p className="auth-message auth-error" role="alert">{error || confirmationError}</p>
        )}
        {notice && <p className="auth-message auth-notice" role="status">{notice}</p>}
        <button className="primary-button" disabled={isSubmitting || !isSupabaseConfigured()} type="submit">
          {isSubmitting ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
        </button>
      </form>

      <p className="auth-switch">
        {isSignup ? "Already have an account?" : "New to Pennywise?"}{" "}
        <Link href={isSignup ? "/login" : "/signup"}>
          {isSignup ? "Sign in" : "Create an account"}
        </Link>
      </p>
      <p className="auth-privacy-note">Your finance data is private to your account.</p>
    </section>
  );
}
