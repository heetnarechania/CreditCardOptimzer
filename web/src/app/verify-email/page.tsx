"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleVerify() {
    setIsLoading(true);
    setMessage(null);

    const response = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });

    const data = (await response.json()) as { message?: string; error?: string };
    setMessage(data.message ?? data.error ?? "Verification complete.");
    setIsLoading(false);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md items-center px-6 py-10">
      <section className="w-full rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Verify Email</h1>
        <p className="mt-2 text-sm text-neutral-600">Complete verification to unlock credential sign-in.</p>
        <button
          type="button"
          onClick={handleVerify}
          disabled={isLoading || !token}
          className="mt-4 w-full rounded-lg bg-neutral-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {isLoading ? "Verifying..." : "Verify"}
        </button>
        {message && <p className="mt-4 rounded-lg bg-neutral-100 p-3 text-sm">{message}</p>}
      </section>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
