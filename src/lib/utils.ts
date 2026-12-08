import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS classes safely without style conflicts.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a Date or ISO date string into a readable format (e.g., "15 Apr 2025")
 */
export function formatDate(date: Date | string | number | null | undefined): string {
  if (!date) return "N/A";
  const parsedDate = new Date(date);
  if (isNaN(parsedDate.getTime())) return "N/A";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}

/**
 * NEP 2020 Credit Calculation:
 * 1 Academic Credit = 30 verified hours of experiential internship work
 */
export function calculateCredits(hours: number, hoursPerCredit: number = 30): number {
  if (!hours || hours <= 0) return 0;
  return Number((hours / hoursPerCredit).toFixed(1));
}