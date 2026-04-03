import AuthShell from "@/components/auth/auth-shell";
import { auth } from "@/lib/auth";
import { signOut } from "next-auth/react";

export default async function Home() {
  const session = await auth();

  if (!session?.user) {
    return <AuthShell />;
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl items-center px-6 py-10">
      <section className="w-full rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Feature 1 complete</p>
        <h1 className="mt-2 text-2xl font-semibold text-neutral-900">Welcome, {session.user.email}</h1>
        <p className="mt-2 text-sm text-neutral-600">
          You are signed in. The next feature will build onboarding and profile setup.
        </p>
        <form
          className="mt-4"
          action={async () => {
            "use server";
            await signOut({ redirect: true });
          }}
        >
          <button
            type="submit"
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium hover:bg-neutral-50"
          >
            Sign out
          </button>
        </form>
      </section>
    </main>
  );
}
