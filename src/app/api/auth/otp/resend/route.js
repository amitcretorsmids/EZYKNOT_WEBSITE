import { NextResponse } from "next/server";
import { resendMsg91Otp, normalizeMobileNumber } from "@/lib/msg91/client";
import { checkRateLimit, getClientIp } from "@/lib/utils/rateLimit";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { phoneNumber, retryType = "text" } = body;

    if (!phoneNumber) {
      return NextResponse.json({ error: "Mobile number is required." }, { status: 400 });
    }

    const { e164 } = normalizeMobileNumber(phoneNumber);
    const ip = getClientIp(request);
    const limitResult = checkRateLimit(`otp-resend:${ip}:${e164}`, {
      maxRequests: 3,
      windowMs: 120_000,
    });

    if (!limitResult.allowed) {
      return NextResponse.json(
        { error: `Please wait ${limitResult.retryAfterSeconds}s before resending OTP.` },
        { status: 429 }
      );
    }

    await resendMsg91Otp(e164, retryType);

    return NextResponse.json({
      success: true,
      phoneNumber: e164,
      message: "OTP resent successfully.",
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unable to resend OTP." },
      { status: 400 }
    );
  }
}
