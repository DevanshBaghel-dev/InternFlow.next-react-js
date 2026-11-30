"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { WorkLog, WorkLogStatus } from "@prisma/client";

export interface CreateWorkLogInput {
  internshipId?: string;
  date: string | Date;
  hours: number | string;
  description: string;
  skillsLearned?: string | null;
  challenges?: string | null;
}

export interface VerifyWorkLogInput {
  logId?: string;
  id?: string;
  workLogId?: string;
  status?: "VERIFIED" | "REJECTED" | WorkLogStatus | string;
  comment?: string;
  supervisorComment?: string;
}

export interface WorkLogActionResult {
  success: boolean;
  message: string;
  error?: string;
  log?: WorkLog;
}

export async function createWorkLogAction(
  data: CreateWorkLogInput
): Promise<WorkLogActionResult> {
  try {
    const session = await auth();

    if (!session?.user) {
      return {
        success: false,
        message: "Unauthorized. Please sign in.",
        error: "Unauthorized. Please sign in.",
      };
    }

    if (session.user.role !== "STUDENT") {
      return {
        success: false,
        message: "Only students can log work hours.",
        error: "Only students can log work hours.",
      };
    }

    let resolvedInternshipId = data.internshipId;

    if (!resolvedInternshipId) {
      const activeApp = await prisma.application.findFirst({
        where: {
          studentId: session.user.id,
          status: "ACCEPTED",
        },
        select: { internshipId: true },
      });
      resolvedInternshipId = activeApp?.internshipId;
    }

    if (!resolvedInternshipId) {
      const anyApp = await prisma.application.findFirst({
        where: { studentId: session.user.id },
        select: { internshipId: true },
      });
      resolvedInternshipId = anyApp?.internshipId;
    }

    if (!resolvedInternshipId) {
      const openInternship = await prisma.internship.findFirst({
        where: { status: "OPEN" },
        select: { id: true },
      });
      resolvedInternshipId = openInternship?.id;
    }

    if (!resolvedInternshipId) {
      return {
        success: false,
        message: "No active internship found to attach this work log to.",
        error: "No active internship found to attach this work log to.",
      };
    }

    let fullDescription = (data.description || "").trim();
    const additionalNotes: string[] = [];

    if (data.skillsLearned && typeof data.skillsLearned === "string" && data.skillsLearned.trim()) {
      additionalNotes.push(`Skills: ${data.skillsLearned.trim()}`);
    }
    if (data.challenges && typeof data.challenges === "string" && data.challenges.trim()) {
      additionalNotes.push(`Challenges: ${data.challenges.trim()}`);
    }

    if (additionalNotes.length > 0) {
      fullDescription = fullDescription
        ? `${fullDescription}\n\n${additionalNotes.join("\n")}`
        : additionalNotes.join("\n");
    }

    const log = await prisma.workLog.create({
      data: {
        studentId: session.user.id,
        internshipId: resolvedInternshipId,
        date: new Date(data.date),
        hours: Number(data.hours),
        description: fullDescription || "Timesheet entry",
        status: WorkLogStatus.PENDING,
      },
    });

    revalidatePath("/work-hours");
    revalidatePath("/dashboard");
    revalidatePath("/supervisor");

    return {
      success: true,
      message: "Work hours logged successfully.",
      log,
    };
  } catch (error) {
    console.error("createWorkLog error:", error);
    const msg = error instanceof Error ? error.message : "Failed to create work log entry.";
    return {
      success: false,
      message: msg,
      error: msg,
    };
  }
}

export async function verifyWorkLogAction(
  arg1: string | VerifyWorkLogInput,
  arg2?: "VERIFIED" | "REJECTED" | WorkLogStatus | string,
  arg3?: string
): Promise<WorkLogActionResult> {
  try {
    const session = await auth();

    if (!session?.user || (session.user.role !== "SUPERVISOR" && session.user.role !== "ADMIN")) {
      return {
        success: false,
        message: "Unauthorized: Supervisor or Admin access required.",
        error: "Unauthorized: Supervisor or Admin access required.",
      };
    }

    let logId: string;
    let targetStatus: WorkLogStatus = WorkLogStatus.VERIFIED;
    let comment: string | null = null;

    if (typeof arg1 === "object" && arg1 !== null) {
      logId = arg1.logId || arg1.id || arg1.workLogId || "";
      targetStatus = arg1.status === "REJECTED" ? WorkLogStatus.REJECTED : WorkLogStatus.VERIFIED;
      comment = arg1.comment || arg1.supervisorComment || null;
    } else {
      logId = String(arg1 || "");
      targetStatus = arg2 === "REJECTED" ? WorkLogStatus.REJECTED : WorkLogStatus.VERIFIED;
      comment = arg3 || null;
    }

    if (!logId) {
      return {
        success: false,
        message: "Work log ID is required.",
        error: "Work log ID is required.",
      };
    }

    const updated = await prisma.workLog.update({
      where: { id: logId },
      data: {
        status: targetStatus,
        verifiedBy: session.user.id,
        verifiedAt: new Date(),
        supervisorComment: comment,
      },
    });

    revalidatePath("/supervisor");
    revalidatePath("/work-hours");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: `Work log marked as ${targetStatus}.`,
      log: updated,
    };
  } catch (error) {
    console.error("verifyWorkLog error:", error);
    const msg = error instanceof Error ? error.message : "Failed to verify timesheet log.";
    return {
      success: false,
      message: msg,
      error: msg,
    };
  }
}

export const createWorkLog = createWorkLogAction;
export const verifyWorkLog = verifyWorkLogAction;