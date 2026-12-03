import { format } from "date-fns";

export function formatCurrencyINR(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return "Free";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDisplayDate(value, pattern = "dd MMM yyyy") {
  if (!value) return "—";
  try {
    const date =
      typeof value?.toDate === "function"
        ? value.toDate()
        : value?._seconds
        ? new Date(value._seconds * 1000)
        : new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return format(date, pattern);
  } catch {
    return "—";
  }
}

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
