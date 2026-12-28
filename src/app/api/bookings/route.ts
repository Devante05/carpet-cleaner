import { NextResponse } from "next/server";
import { createBookingRequest } from "@/lib/bookings";

const STATUS_BY_CODE: Record<string, number> = {
  not_configured: 503,
  invalid: 400,
  slot_unavailable: 409,
  slot_taken: 409,
  rate_limited: 429,
  server_error: 500,
};

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "invalid", message: "Invalid request." },
      { status: 400 },
    );
  }

  try {
    const result = await createBookingRequest(body);
    return NextResponse.json(result, {
      status: result.ok ? 201 : (STATUS_BY_CODE[result.code] ?? 500),
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[api/bookings] failed", error);
    return NextResponse.json(
      {
        ok: false,
        code: "server_error",
        message:
          "We couldn't save your request right now. Please try again or call us.",
      },
      { status: 500 },
    );
  }
}
