"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { formatSemesterToYear, parseAcademicYearToSemester } from "@/lib/academic-utils";

export interface StudentAcademicProfileInput {
  name?: string;
  rollNumber: string;
  branch: string;
  academicYear?: string | number | null;
  college?: string;
  institution?: string;
}

export interface ProfileActionResult {
  success: boolean;
  error?: string;
  user?: {
    id: string;
    name: string | null;
    email: string | null;
    rollNumber: string | null;
    branch: string | null;
    academicYear: string | null;
    college: string | null;
    institution?: string | null;
    earnedCredits: number | null;
  };
}

export async function updateStudentAcademicProfileAction(
  data: StudentAcademicProfileInput
): Promise<ProfileActionResult> {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized. Please sign in." };
  }

  if (session.user.role !== "STUDENT") {
    return { success: false, error: "Only students can update academic profiles." };
  }

  if (!data.rollNumber?.trim()) {
    return { success: false, error: "Roll number is required." };
  }

  if (!data.branch?.trim()) {
    return { success: false, error: "Branch / Department is required." };
  }

  const semesterNumber = parseAcademicYearToSemester(data.academicYear);
  const collegeName = (data.college ?? data.institution ?? "").trim();

  try {
    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(data.name?.trim() ? { name: data.name.trim() } : {}),
        rollNumber: data.rollNumber.trim(),
        branch: data.branch.trim(),
        semester: semesterNumber,
        institution: collegeName || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        rollNumber: true,
        branch: true,
        semester: true,
        institution: true,
      },
    });

    const acceptedApplications = await prisma.application.findMany({
      where: { studentId: session.user.id, status: "ACCEPTED" },
      include: { internship: { select: { maxCredits: true } } },
    });
    const earnedCredits = acceptedApplications.reduce(
      (acc, app) => acc + (app.internship?.maxCredits ?? 0),
      0
    );

    revalidatePath("/dashboard");
    revalidatePath("/profile");

    return {
      success: true,
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        rollNumber: updated.rollNumber,
        branch: updated.branch,
        academicYear: formatSemesterToYear(updated.semester),
        college: updated.institution,
        institution: updated.institution,
        earnedCredits,
      },
    };
  } catch (error: unknown) {
    console.error("Error updating academic profile:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save profile. Please try again.",
    };
  }
}

export async function updateStudentProfile(
  formDataOrInput: FormData | StudentAcademicProfileInput
): Promise<ProfileActionResult> {
  if (formDataOrInput instanceof FormData) {
    const input: StudentAcademicProfileInput = {
      name: (formDataOrInput.get("name") as string) || undefined,
      rollNumber: (formDataOrInput.get("rollNumber") as string) || "",
      branch: (formDataOrInput.get("branch") as string) || "",
      academicYear: (formDataOrInput.get("academicYear") as string) || undefined,
      college:
        (formDataOrInput.get("college") as string) ||
        (formDataOrInput.get("institution") as string) ||
        undefined,
      institution:
        (formDataOrInput.get("institution") as string) ||
        (formDataOrInput.get("college") as string) ||
        undefined,
    };
    return updateStudentAcademicProfileAction(input);
  }

  return updateStudentAcademicProfileAction(formDataOrInput);
}