import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS classes safely without style conflicts.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a Date object or date string into a readable academic format.
 * Example: "14 Mar 2025"
 */
export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "N/A";
  const parsedDate = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}

/**
 * Calculates academic credits from verified hours and the conversion rate.
 * Rounds to 2 decimal places (e.g., 45 hours / 30 rate = 1.5 credits).
 */
export function calculateCredits(
  verifiedHours: number,
  hoursPerCredit: number = 30
): number {
  if (hoursPerCredit <= 0 || verifiedHours <= 0) return 0;
  return Number((verifiedHours / hoursPerCredit).toFixed(2));
}