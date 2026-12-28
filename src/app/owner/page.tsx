import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { OwnerDashboard } from "@/components/owner/owner-dashboard";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getOwnerSession } from "@/lib/auth";
import {
  toBookingRow,
  type BlockRow,
  type BookingRow,
  type SlotHour,
} from "@/lib/booking";
import {
  createSupabaseServerClient,
  isOwnerAuthConfigured,
} from "@/lib/supabase/server";

export const metadata = {
  title: "Owner dashboard",
  description: "Manage booking requests for Williams Carpet Cleaning.",
};

// Auth-gated route: render per request so unauthenticated visitors get a real
// redirect to /owner/login instead of a prerendered shell.
export const instant = false;

export default async function OwnerPage() {
  // Reading the owner session uses cookies, so this route renders per request.
  await connection();

  let content: React.ReactNode;
  if (!isOwnerAuthConfigured()) {
    content = <OwnerUnavailable />;
  } else {
    const session = await getOwnerSession();
    if (!session) redirect("/owner/login");
    content = (
      <Suspense fallback={<DashboardSkeleton />}>
        <OwnerData email={session.email} />
      </Suspense>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-cream-100/60">
        <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
          {content}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

async function OwnerData({ email }: { email: string }) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <OwnerUnavailable />;

  const [
    { data: bookingRows, error: bookingsError },
    { data: blockRows, error: blocksError },
  ] = await Promise.all([
    supabase
      .from("bookings")
      .select("*")
      .order("service_date", { ascending: true })
      .order("slot_start", { ascending: true })
      .limit(500),
    supabase
      .from("availability_blocks")
      .select("*")
      .order("block_date", { ascending: true })
      .order("slot_start", { ascending: true })
      .limit(500),
  ]);

  if (bookingsError || blocksError) {
    console.error("[owner] dashboard query failed", bookingsError ?? blocksError);
    return (
      <ErrorCard message="We couldn't load your bookings right now. Refresh the page to try again." />
    );
  }

  const bookings: BookingRow[] = (bookingRows ?? []).map((row) =>
    toBookingRow(row as Record<string, unknown>),
  );
  const blocks: BlockRow[] = (blockRows ?? []).map((row) => ({
    id: String(row.id),
    block_date: String(row.block_date),
    slot_start:
      row.slot_start === null || row.slot_start === undefined
        ? null
        : (Number(row.slot_start) as SlotHour),
    reason:
      row.reason === null || row.reason === undefined ? null : String(row.reason),
    created_by:
      row.created_by === null || row.created_by === undefined
        ? null
        : String(row.created_by),
    created_at: String(row.created_at),
  }));

  return <OwnerDashboard email={email} bookings={bookings} blocks={blocks} />;
}

function DashboardSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse space-y-6">
      <div className="h-10 w-72 rounded-2xl bg-white" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className="h-28 rounded-2xl border border-cream-200 bg-white"
          />
        ))}
      </div>
      <div className="h-64 rounded-3xl border border-cream-200 bg-white" />
    </div>
  );
}

function OwnerUnavailable() {
  return (
    <div className="mx-auto max-w-xl rounded-[2rem] border border-cream-200 bg-white p-8 shadow-sm sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
        Owner access
      </p>
      <h1 className="mt-3 font-display text-4xl tracking-tight text-ink-900">
        Owner tools aren&apos;t connected yet
      </h1>
      <p className="mt-4 leading-relaxed text-ink-700">
        Add the Supabase project keys to this site&apos;s environment variables
        to turn on the booking dashboard.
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

function ErrorCard({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-xl rounded-[2rem] border border-brand-100 bg-brand-50 p-8 text-brand-700">
      <p className="font-semibold">{message}</p>
    </div>
  );
}
