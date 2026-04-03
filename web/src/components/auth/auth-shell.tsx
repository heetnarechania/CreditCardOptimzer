"use client";

import { FormEvent, useMemo, useState } from "react";
import { signIn } from "next-auth/react";

type Mode = "signin" | "signup" | "forgot";

export default function AuthShell() {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const heading = useMemo(() => {
    if (mode === "signup") return "Create your account";
    if (mode === "forgot") return "Reset your password";
    return "Sign in";
  }, [mode]);

  async function onCredentialsSignIn(e: FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: true,
      redirectTo: "/",
    });

    if (result?.error) {
      setMessage("Sign in failed. Confirm your credentials and email verification.");
    }

    setIsLoading(false);
  }

  async function onSignUp(e: FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, name, consentAccepted: true }),
    });

    const data = (await response.json()) as { message?: string; error?: string };
    setMessage(data.message ?? data.error ?? "Signup request completed.");
    setIsLoading(false);
  }

  async function onForgotPassword(e: FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = (await response.json()) as { message?: string; error?: string };
    setMessage(data.message ?? data.error ?? "If the account exists, reset instructions are on the way.");
    setIsLoading(false);
  }

  async function onResendVerification() {
    if (!email) {
      setMessage("Enter your email first, then resend verification.");
      return;
    }

    const response = await fetch("/api/auth/resend-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = (await response.json()) as { message?: string; error?: string };
    setMessage(data.message ?? data.error ?? "Verification resend requested.");
  }

  async function socialLogin(provider: "google" | "apple") {
    await signIn(provider, { redirectTo: "/" });
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md items-center px-6 py-10">
      <section className="w-full rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Credit Card Optimizer</p>
        <h1 className="mt-2 text-2xl font-semibold text-neutral-900">{heading}</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Email, Google, and Apple sign-in are enabled for this MVP.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium hover:bg-neutral-50"
            type="button"
            onClick={() => socialLogin("google")}
          >
            Continue with Google
          </button>
          <button
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium hover:bg-neutral-50"
            type="button"
            onClick={() => socialLogin("apple")}
          >
            Continue with Apple
          </button>
        </div>

        <div className="my-4 h-px bg-neutral-200" />

        {mode === "signin" && (
          <form className="space-y-3" onSubmit={onCredentialsSignIn}>
            <label className="block text-sm font-medium text-neutral-700" htmlFor="signin-email">
              Email
            </label>
            <input
              id="signin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2"
              required
            />
            <label className="block text-sm font-medium text-neutral-700" htmlFor="signin-password">
              Password
            </label>
            <input
              id="signin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2"
              required
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-lg bg-neutral-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        )}

        {mode === "signup" && (
          <form className="space-y-3" onSubmit={onSignUp}>
            <label className="block text-sm font-medium text-neutral-700" htmlFor="signup-name">
              Name
            </label>
            <input
              id="signup-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
            <label className="block text-sm font-medium text-neutral-700" htmlFor="signup-email">
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2"
              required
            />
            <label className="block text-sm font-medium text-neutral-700" htmlFor="signup-password">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2"
              required
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-lg bg-neutral-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {isLoading ? "Creating account..." : "Create account"}
            </button>
          </form>
        )}

        {mode === "forgot" && (
          <form className="space-y-3" onSubmit={onForgotPassword}>
            <label className="block text-sm font-medium text-neutral-700" htmlFor="forgot-email">
              Email
            </label>
            <input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2"
              required
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-lg bg-neutral-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {isLoading ? "Sending reset link..." : "Send reset link"}
            </button>
          </form>
        )}

        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <button className="text-blue-700 underline" type="button" onClick={() => setMode("signin")}>Sign in</button>
          <button className="text-blue-700 underline" type="button" onClick={() => setMode("signup")}>Sign up</button>
          <button className="text-blue-700 underline" type="button" onClick={() => setMode("forgot")}>Forgot password</button>
          <button className="text-blue-700 underline" type="button" onClick={onResendVerification}>Resend verification</button>
        </div>

        {message && <p className="mt-4 rounded-lg bg-neutral-100 p-3 text-sm text-neutral-700">{message}</p>}
      </section>
    </main>
  );
}
