import Link from "next/link";

export default function OwnerPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Owner login</h1>
      <p className="mt-4 text-slate-600">
        Owner authentication is in place in Phase 2. Dashboard and job controls
        arrive in Phase 4.
      </p>
      <Link className="mt-8 inline-block underline underline-offset-4" href="/">
        Back home
      </Link>
    </main>
  );
}
