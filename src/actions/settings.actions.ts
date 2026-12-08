"use server";

import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";
import { revalidatePath } from "next/cache";

function formatError(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

/**
 * ADMIN ONLY: Updates the platform-wide academic credit conversion rate.
 * Example: 30 verified work hours = 1 academic demonstration credit.
 */
export async function updateCreditConversionRate(hoursPerCredit: number) {
  try {
    await requireRole(["ADMIN"]);

    const parsedHours = Number(hoursPerCredit);
    if (isNaN(parsedHours) || parsedHours < 5 || parsedHours > 120) {
      return {
        success: false,
        error: "Hours per credit must be a number between 5 and 120.",
      };
    }

    await prisma.creditSetting.upsert({
      where: { id: "default-rate" },
      update: { hoursPerCredit: parsedHours },
      create: {
        id: "default-rate",
        hoursPerCredit: parsedHours,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/credits");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: `Credit conversion rate updated: ${parsedHours} verified hours = 1 credit.`,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: formatError(error, "Failed to update credit conversion rate."),
    };
  }
}