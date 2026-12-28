import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { LockIcon } from "@/components/icons";
import { LoginForm } from "@/components/owner/login-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getOwnerSession } from "@/lib/auth";
import { isOwnerAuthConfigured } from "@/lib/supabase/server";

export const metadata = {
  title: "Owner login",
  description: "Sign in to the Williams Carpet Cleaning booking dashboard.",
};

export const instant = false;

export default async function OwnerLoginPage() {
  await connection();

  let content: React.ReactNode;
  if (!isOwnerAuthConfigured()) {
    content = <OwnerAuthUnavailable />;
  } else {
    const session = await getOwnerSession();
    if (session) redirect("/owner");
    content = <LoginForm />;
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-md px-5 py-16 sm:px-8 sm:py-24">
          {content}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function OwnerAuthUnavailable() {
  return (
    <div className="rounded-[2rem] border border-cream-200 bg-white p-8 shadow-sm sm:p-10">
      <span
        aria-hidden="true"
        className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"
      >
        <LockIcon className="h-6 w-6" />
      </span>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
        Owner access
      </p>
      <h1 className="mt-3 font-display text-4xl tracking-tight text-ink-900">
        Owner tools aren&apos;t connected yet
      </h1>
      <p className="mt-4 leading-relaxed text-ink-700">
        The booking dashboard becomes available once the Supabase project keys
        are added to this site&apos;s environment variables.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex items-center gap-2 rounded-full border border-cream-300 bg-cream-50 px-6 py-3 text-sm font-semibold text-ink-900 transition hover:bg-cream-100"
      >
        Back home
      </Link>
    </div>
  );
}
