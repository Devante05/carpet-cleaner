"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState, LoginState } from "@/lib/action-state";
import { getOwnerSession } from "@/lib/auth";
import { toBookingRow, todayCentral, type BookingStatus } from "@/lib/booking";
import { sendBookingStatusEmail } from "@/lib/email";
import { OWNER_EMAIL } from "@/lib/owner";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  blockIdSchema,
  blockInputSchema,
  bookingStatusUpdateSchema,
} from "@/lib/validation";

/* -------------------------------------------------------------------------- */
/* Auth                                                                        */
/* -------------------------------------------------------------------------- */

export async function signInAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "Enter your email and password." };
  if (email !== OWNER_EMAIL) return { error: "Incorrect email or password." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Owner sign-in isn't configured yet." };

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Incorrect email or password." };

  redirect("/owner");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  redirect("/");
}

/* -------------------------------------------------------------------------- */
/* Bookings                                                                    */
/* -------------------------------------------------------------------------- */

export async function updateBookingStatusAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getOwnerSession();
  if (!session) return { error: "Your session has expired. Sign in again." };

  const parsed = bookingStatusUpdateSchema.safeParse({
    bookingId: formData.get("bookingId"),
    status: formData.get("status"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid update." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase isn't configured." };

  const { data: existing, error: fetchError } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", parsed.data.bookingId)
    .maybeSingle();
  if (fetchError || !existing) {
    return { error: "We couldn't find that booking." };
  }

  const booking = toBookingRow(existing as Record<string, unknown>);
  const nextStatus: BookingStatus = parsed.data.status;
  if (booking.status === nextStatus) {
    revalidatePath("/owner");
    return { error: null };
  }

  const { data: updated, error: updateError } = await supabase
    .from("bookings")
    .update({ status: nextStatus, status_changed_by: session.email })
    .eq("id", booking.id)
    .select("*")
    .single();

  if (updateError || !updated) {
    console.error("[owner] status update failed", updateError);
    return { error: "Couldn't update the booking. Try again." };
  }

  try {
    await sendBookingStatusEmail(
      toBookingRow(updated as Record<string, unknown>),
      nextStatus,
    );
  } catch (error) {
    console.error("[owner] status email failed", error);
  }

  revalidatePath("/owner");
  return { error: null, message: `Marked as ${nextStatus}.` };
}

/* -------------------------------------------------------------------------- */
/* Availability blocks                                                         */
/* -------------------------------------------------------------------------- */

export async function addBlockAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getOwnerSession();
  if (!session) return { error: "Your session has expired. Sign in again." };

  const parsed = blockInputSchema.safeParse({
    blockDate: formData.get("blockDate"),
    slotStart: formData.get("slotStart") ?? "",
    reason: formData.get("reason") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid block." };
  }
  if (parsed.data.blockDate < todayCentral()) {
    return { error: "Choose today or a future date." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase isn't configured." };

  const slotStart =
    parsed.data.slotStart === "" ? null : Number(parsed.data.slotStart);

  const { error } = await supabase.from("availability_blocks").insert({
    block_date: parsed.data.blockDate,
    slot_start: slotStart,
    reason: parsed.data.reason || null,
    created_by: session.email,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "That date and time is already blocked." };
    }
    console.error("[owner] block insert failed", error);
    return { error: "Couldn't save the block. Try again." };
  }

  revalidatePath("/owner");
  return { error: null, message: "Blocked." };
}

export async function removeBlockAction(formData: FormData): Promise<void> {
  const session = await getOwnerSession();
  if (!session) return;

  const parsed = blockIdSchema.safeParse({ blockId: formData.get("blockId") });
  if (!parsed.success) return;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return;

  const { error } = await supabase
    .from("availability_blocks")
    .delete()
    .eq("id", parsed.data.blockId);
  if (error) console.error("[owner] block delete failed", error);

  revalidatePath("/owner");
}
