"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { ApplicationStatus } from "@prisma/client";

export interface ApplyInternshipInput {
  internshipId: string;
  coverNote?: string;
}

export type ApplicationStatusType = "ACCEPTED" | "REJECTED" | "PENDING";

export interface UpdateApplicationStatusInput {
  applicationId: string;
  status: ApplicationStatusType;
  notes?: string;
}

export interface ApplicationActionResult {
  success: boolean;
  message?: string;
  error?: string;
  applicationId?: string;
  data?: unknown;
}

/**
 * Apply to an internship (Student Action)
 * Supports both object payload and positional arguments (internshipId, coverNote)
 */
export async function applyForInternshipAction(
  idOrData: string | ApplyInternshipInput,
  coverNoteParam?: string
): Promise<ApplicationActionResult> {
  const session = await auth();

  if (!session?.user?.id) {
    const msg = "Unauthorized. Please sign in to apply.";
    return { success: false, error: msg, message: msg };
  }

  if (session.user.role !== "STUDENT") {
    const msg = "Only students are eligible to apply for internships.";
    return { success: false, error: msg, message: msg };
  }

  let internshipId: string;
  let coverNote: string | undefined;

  if (typeof idOrData === "object" && idOrData !== null) {
    internshipId = idOrData.internshipId;
    coverNote = idOrData.coverNote;
  } else {
    internshipId = idOrData;
    coverNote = coverNoteParam;
  }

  if (!internshipId) {
    const msg = "Internship ID is required.";
    return { success: false, error: msg, message: msg };
  }

  try {
    const internship = await prisma.internship.findUnique({
      where: { id: internshipId },
    });

    if (!internship) {
      const msg = "Internship opportunity not found.";
      return { success: false, error: msg, message: msg };
    }

    const existing = await prisma.application.findFirst({
      where: {
        internshipId,
        studentId: session.user.id,
      },
    });

    if (existing) {
      const msg = "You have already applied for this internship.";
      return { success: false, error: msg, message: msg };
    }

    const application = await prisma.application.create({
      data: {
        internshipId,
        studentId: session.user.id,
        status: ApplicationStatus.PENDING,
        coverNote: coverNote?.trim() || null,
      },
    });

    revalidatePath("/internships");
    revalidatePath(`/internships/${internshipId}`);
    revalidatePath("/dashboard");
    revalidatePath("/supervisor");

    const successMsg = "Application submitted successfully.";
    return {
      success: true,
      message: successMsg,
      applicationId: application.id,
    };
  } catch (error: unknown) {
    console.error("Error applying to internship:", error);
    const errorMsg =
      error instanceof Error ? error.message : "Failed to submit application.";
    return { success: false, error: errorMsg, message: errorMsg };
  }
}

/**
 * Compatibility alias
 */
export async function applyToInternship(
  idOrData: string | ApplyInternshipInput,
  coverNote?: string
): Promise<ApplicationActionResult> {
  return applyForInternshipAction(idOrData, coverNote);
}

/**
 * Update application status (Supervisor / Admin Action)
 * Supports both object payload and positional arguments:
 *   updateApplicationStatusAction({ applicationId, status })
 *   updateApplicationStatusAction(applicationId, status, notes)
 */
export async function updateApplicationStatusAction(
  idOrData: string | UpdateApplicationStatusInput,
  statusParam?: ApplicationStatusType | ApplicationStatus,
  notesParam?: string
): Promise<ApplicationActionResult> {
  const session = await auth();

  if (!session?.user?.id) {
    const msg = "Unauthorized. Please sign in.";
    return { success: false, error: msg, message: msg };
  }

  if (session.user.role !== "SUPERVISOR" && session.user.role !== "ADMIN") {
    const msg =
      "Only faculty supervisors and administrators can update application status.";
    return { success: false, error: msg, message: msg };
  }

  let applicationId: string;
  let status: ApplicationStatusType;
  let notes: string | undefined;

  if (typeof idOrData === "object" && idOrData !== null) {
    applicationId = idOrData.applicationId;
    status = idOrData.status;
    notes = idOrData.notes;
  } else {
    applicationId = idOrData;
    status = statusParam as ApplicationStatusType;
    notes = notesParam;
  }

  if (!applicationId) {
    const msg = "Application ID is required.";
    return { success: false, error: msg, message: msg };
  }

  const validStatus = ApplicationStatus[status as keyof typeof ApplicationStatus];
  if (!validStatus) {
    const msg = `Invalid status: ${status}`;
    return { success: false, error: msg, message: msg };
  }

  try {
    const existing = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { internship: true, student: true },
    });

    if (!existing) {
      const msg = "Application record not found.";
      return { success: false, error: msg, message: msg };
    }

    // Only update schema-valid fields (status)
    await prisma.application.update({
      where: { id: applicationId },
      data: {
        status: validStatus,
      },
    });

    if (notes?.trim()) {
      console.log(`[Supervisor/Admin Audit] Note for application ${applicationId}: ${notes.trim()}`);
    }

    revalidatePath("/supervisor");
    revalidatePath("/admin");
    revalidatePath("/dashboard");
    revalidatePath("/internships");

    const successMsg = `Application status updated to ${status}.`;
    return {
      success: true,
      message: successMsg,
      applicationId,
    };
  } catch (error: unknown) {
    console.error("Error updating application status:", error);
    const errorMsg =
      error instanceof Error ? error.message : "Failed to update application status.";
    return { success: false, error: errorMsg, message: errorMsg };
  }
}

/**
 * Compatibility alias
 */
export async function updateApplicationStatus(
  idOrData: string | UpdateApplicationStatusInput,
  statusParam?: ApplicationStatusType | ApplicationStatus,
  notesParam?: string
): Promise<ApplicationActionResult> {
  return updateApplicationStatusAction(idOrData, statusParam, notesParam);
}