/**
 * Lightweight className merge helper without extra dependencies.
 */
export function cn(...inputs) {
  return inputs
    .flat(Infinity)
    .filter((item) => typeof item === "string" && item.trim().length > 0)
    .join(" ");
}
