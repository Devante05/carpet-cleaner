import Link from "next/link";

export default function BookPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Booking</h1>
      <p className="mt-4 text-slate-600">
        The booking shell is in place. Service selection, availability,
        add-ons, address, and confirmation arrive in Phase 3.
      </p>
      <Link className="mt-8 inline-block underline underline-offset-4" href="/">
        Back home
      </Link>
    </main>
  );
}
