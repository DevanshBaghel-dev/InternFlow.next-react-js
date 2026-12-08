"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export interface SubmitEvaluationInput {
  applicationId?: string;
  studentId: string;
  internshipId?: string;
  technicalScore?: number;
  communication?: number;
  softSkillScore?: number;
  workEthicScore?: number;
  rating?: number;
  feedback?: string;
  comments?: string;
  strengths?: string;
  improvements?: string;
  recommendation?: string;
}

export async function submitEvaluation(input: SubmitEvaluationInput) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Authentication required." };
    }

    const userRole = session.user.role;
    if (userRole !== "SUPERVISOR" && userRole !== "ADMIN") {
      return {
        success: false,
        error: "Only supervisors or admins can submit performance evaluations.",
      };
    }

    if (!input.studentId) {
      return { success: false, error: "Student selection is required." };
    }

    // Resolve required internshipId using studentId
    let resolvedInternshipId = input.internshipId;
    if (!resolvedInternshipId) {
      const activeApp = await prisma.application.findFirst({
        where: {
          studentId: input.studentId,
          status: "ACCEPTED",
        },
        select: { internshipId: true },
      });
      resolvedInternshipId = activeApp?.internshipId;
    }

    if (!resolvedInternshipId) {
      const anyApp = await prisma.application.findFirst({
        where: { studentId: input.studentId },
        select: { internshipId: true },
      });
      resolvedInternshipId = anyApp?.internshipId;
    }

    if (!resolvedInternshipId) {
      return {
        success: false,
        error: "No associated internship found for the selected student.",
      };
    }

    // Prisma schema requires 'overallFeedback'
    const feedbackText =
      input.feedback ||
      input.comments ||
      input.strengths ||
      "Student completed assigned tasks and demonstrated satisfactory performance.";

    const evaluation = await prisma.evaluation.create({
      data: {
        supervisorId: session.user.id,
        studentId: input.studentId,
        internshipId: resolvedInternshipId,
        rating: input.rating ? Number(input.rating) : undefined,
        overallFeedback: feedbackText,
        recommendation: input.recommendation || undefined,
      },
    });

    revalidatePath("/supervisor");
    revalidatePath("/dashboard");
    revalidatePath("/credits");

    return {
      success: true,
      data: evaluation,
      message: "Performance evaluation recorded successfully.",
    };
  } catch (error) {
    console.error("submitEvaluation error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to record evaluation.",
    };
  }
}

export const submitEvaluationAction = submitEvaluation;