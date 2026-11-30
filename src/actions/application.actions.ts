"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Application, ApplicationStatus } from "@prisma/client";

export interface ApplyInput {
  internshipId: string;
  coverNote?: string | null;
  coverLetter?: string | null;
  resumeUrl?: string | null;
}

export interface UpdateApplicationStatusInput {
  applicationId: string;
  status: ApplicationStatus | "ACCEPTED" | "REJECTED" | "PENDING" | string;
  adminNotes?: string;
  notes?: string;
}

export interface ApplicationActionResult {
  success: boolean;
  message: string;
  error?: string;
  application?: Application;
}

export async function applyForInternshipAction(
  input: ApplyInput
): Promise<ApplicationActionResult> {
  try {
    const session = await auth();

    if (!session?.user) {
      return {
        success: false,
        message: "You must be signed in to apply.",
        error: "You must be signed in to apply.",
      };
    }

    if (session.user.role !== "STUDENT") {
      return {
        success: false,
        message: "Only students are eligible to submit internship applications.",
        error: "Only students are eligible to submit internship applications.",
      };
    }

    const { internshipId, coverNote, coverLetter, resumeUrl } = input;

    if (!internshipId) {
      return {
        success: false,
        message: "Internship ID is required.",
        error: "Internship ID is required.",
      };
    }

    const existingApplication = await prisma.application.findFirst({
      where: {
        studentId: session.user.id,
        internshipId,
      },
    });

    if (existingApplication) {
      return {
        success: false,
        message: "You have already applied for this internship.",
        error: "You have already applied for this internship.",
      };
    }

    // Resolves note from either coverNote or coverLetter
    const note = (coverNote || coverLetter || "").trim() || null;

    // Prisma Schema has `coverNote`, NOT `coverLetter`
    const application = await prisma.application.create({
      data: {
        studentId: session.user.id,
        internshipId,
        coverNote: note,
        resumeUrl: resumeUrl || null,
        status: ApplicationStatus.PENDING,
      },
    });

    revalidatePath("/internships");
    revalidatePath(`/internships/${internshipId}`);
    revalidatePath("/applications");
    revalidatePath("/supervisor");
    revalidatePath("/admin");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: "Application submitted successfully.",
      application,
    };
  } catch (error) {
    console.error("applyForInternshipAction error:", error);
    const msg = error instanceof Error ? error.message : "Failed to submit application.";
    return {
      success: false,
      message: msg,
      error: msg,
    };
  }
}

export async function applyToInternship(
  arg1: string | ApplyInput,
  arg2?: { coverNote?: string; coverLetter?: string; resumeUrl?: string }
): Promise<ApplicationActionResult> {
  if (typeof arg1 === "string") {
    return applyForInternshipAction({
      internshipId: arg1,
      coverNote: arg2?.coverNote || arg2?.coverLetter,
      resumeUrl: arg2?.resumeUrl,
    });
  }
  return applyForInternshipAction(arg1);
}

export async function updateApplicationStatusAction(
  input: UpdateApplicationStatusInput
): Promise<ApplicationActionResult> {
  try {
    const session = await auth();

    if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "SUPERVISOR")) {
      return {
        success: false,
        message: "Unauthorized: Supervisor or Admin privileges required.",
        error: "Unauthorized: Supervisor or Admin privileges required.",
      };
    }

    const targetStatus = input.status as ApplicationStatus;

    const updated = await prisma.application.update({
      where: { id: input.applicationId },
      data: {
        status: targetStatus,
        notes: input.adminNotes || input.notes || undefined,
      },
    });

    revalidatePath("/supervisor");
    revalidatePath("/admin");
    revalidatePath("/applications");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: `Application marked as ${targetStatus}.`,
      application: updated,
    };
  } catch (error) {
    console.error("updateApplicationStatusAction error:", error);
    const msg = error instanceof Error ? error.message : "Failed to update application status.";
    return {
      success: false,
      message: msg,
      error: msg,
    };
  }
}

export const updateApplicationStatus = updateApplicationStatusAction;
export const applyForInternship = applyForInternshipAction;