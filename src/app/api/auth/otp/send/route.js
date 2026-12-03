import { NextResponse } from "next/server";
import { sendMsg91Otp, normalizeMobileNumber } from "@/lib/msg91/client";
import { checkRateLimit, getClientIp } from "@/lib/utils/rateLimit";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { phoneNumber } = body;

    if (!phoneNumber) {
      return NextResponse.json({ error: "Mobile number is required." }, { status: 400 });
    }

    const { e164 } = normalizeMobileNumber(phoneNumber);
    const ip = getClientIp(request);
    const limitResult = checkRateLimit(`otp-send:${ip}:${e164}`, {
      maxRequests: 4,
      windowMs: 120_000,
    });

    if (!limitResult.allowed) {
      return NextResponse.json(
        {
          error: `Too many OTP requests. Please try again in ${limitResult.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const result = await sendMsg91Otp(e164);

    return NextResponse.json({
      success: true,
      phoneNumber: result.e164,
      message: "OTP sent successfully.",
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unable to send OTP." },
      { status: 400 }
    );
  }
}
