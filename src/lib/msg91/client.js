/**
 * MSG91 OTP API v5 Client (SERVER-ONLY).
 * Handles sending, verifying, and resending mobile OTPs directly via MSG91.
 * OTPs are NEVER stored in Firestore.
 */

const MSG91_BASE_URL = "https://control.msg91.com/api/v5";

export function isMsg91Configured() {
  return Boolean(process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID);
}

/**
 * Normalizes a phone number to E.164 (+91XXXXXXXXXX) and MSG91 digit format (91XXXXXXXXXX).
 */
export function normalizeMobileNumber(rawInput, defaultCountryCode = "91") {
  const cleaned = String(rawInput || "").replace(/[^\d+]/g, "");
  let digits = cleaned.replace(/^\+/, "");

  if (digits.length === 10) {
    digits = `${defaultCountryCode}${digits}`;
  }

  if (!/^\d{11,15}$/.test(digits)) {
    throw new Error("Please enter a valid 10-digit mobile number or full international number.");
  }

  return {
    msg91Mobile: digits,
    e164: `+${digits}`,
  };
}

export async function sendMsg91Otp(rawPhone) {
  if (!isMsg91Configured()) {
    throw new Error(
      "MSG91 OTP service is not configured. Set MSG91_AUTH_KEY and MSG91_TEMPLATE_ID in .env.local."
    );
  }

  const { msg91Mobile, e164 } = normalizeMobileNumber(rawPhone);
  const expiryMinutes = Number(process.env.MSG91_OTP_EXPIRY_MINUTES || 5);

  const response = await fetch(`${MSG91_BASE_URL}/otp`, {
    method: "POST",
    headers: {
      authkey: process.env.MSG91_AUTH_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      template_id: process.env.MSG91_TEMPLATE_ID,
      mobile: msg91Mobile,
      otp_length: 6,
      otp_expiry: expiryMinutes,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.type === "error") {
    throw new Error(data.message || "Failed to send OTP via MSG91.");
  }

  return {
    success: true,
    e164,
    requestId: data.request_id || null,
  };
}

export async function verifyMsg91Otp(rawPhone, otp) {
  if (!process.env.MSG91_AUTH_KEY) {
    throw new Error("MSG91 OTP service is not configured. Set MSG91_AUTH_KEY in .env.local.");
  }

  const cleanOtp = String(otp || "").trim();
  if (!/^\d{4,8}$/.test(cleanOtp)) {
    throw new Error("Please enter a valid numeric OTP.");
  }

  const { msg91Mobile, e164 } = normalizeMobileNumber(rawPhone);

  const url = `${MSG91_BASE_URL}/otp/verify?otp=${encodeURIComponent(
    cleanOtp
  )}&mobile=${encodeURIComponent(msg91Mobile)}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      authkey: process.env.MSG91_AUTH_KEY,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.type === "error") {
    const msg = String(data.message || "Invalid or expired OTP.");
    throw new Error(msg);
  }

  return {
    verified: true,
    e164,
    msg91Mobile,
  };
}

export async function resendMsg91Otp(rawPhone, retryType = "text") {
  if (!process.env.MSG91_AUTH_KEY) {
    throw new Error("MSG91 OTP service is not configured.");
  }

  const { msg91Mobile, e164 } = normalizeMobileNumber(rawPhone);
  const safeType = retryType === "voice" ? "voice" : "text";

  const url = `${MSG91_BASE_URL}/otp/retry?retrytype=${safeType}&mobile=${encodeURIComponent(
    msg91Mobile
  )}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      authkey: process.env.MSG91_AUTH_KEY,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.type === "error") {
    throw new Error(data.message || "Failed to resend OTP.");
  }

  return {
    success: true,
    e164,
  };
}
