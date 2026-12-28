import { NextResponse } from "next/server";
import { checkBookingDate } from "@/lib/booking";
import { getDayAvailability } from "@/lib/bookings";
import { isBookingBackendConfigured } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") ?? "";

  const dateCheck = checkBookingDate(date);
  if (!dateCheck.ok) {
    const message =
      dateCheck.reason === "past"
        ? "Please choose today or a later date."
        : dateCheck.reason === "too_far"
          ? "That date is too far ahead."
          : "Choose a valid date.";
    return NextResponse.json(
      { error: "invalid_date", message },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!isBookingBackendConfigured()) {
    return NextResponse.json(
      {
        error: "not_configured",
        message:
          "Online booking isn't available right now. Please call or email us to book.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const availability = await getDayAvailability(date);
    return NextResponse.json(availability, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[api/availability] failed", error);
    return NextResponse.json(
      {
        error: "server_error",
        message: "We couldn't load available times. Please try again.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
