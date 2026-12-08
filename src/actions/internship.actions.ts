"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { revalidatePath } from "next/cache";
import { InternshipMode } from "@prisma/client";

export async function createInternshipAction(data: {
  title: string;
  company: string;
  category?: string;
  department?: string;
  location: string;
  mode: InternshipMode;
  stipend: string;
  duration: string;
  maxCredits: number;
  deadline?: string;
  requirements: string;
  description: string;
}) {
  try {
    const user = await requireAuth();

    if (user.role !== "ADMIN") {
      return {
        success: false,
        message: "Only administrators are authorized to create internship listings.",
      };
    }

    if (!data.title?.trim() || !data.company?.trim() || !data.description?.trim()) {
      return {
        success: false,
        message: "Please fill in all required fields (Title, Company, and Description).",
      };
    }

    const parsedDeadline = data.deadline
      ? new Date(data.deadline)
      : new Date(Date.now() + 60 * 24 * 60 * 60 * 1000); // 60 days default

    await prisma.internship.create({
      data: {
        title: data.title.trim(),
        company: data.company.trim(),
        category: data.category?.trim() || "Engineering",
        department: data.department?.trim() || "Technology",
        location: data.location?.trim() || "Remote",
        mode: data.mode || "REMOTE",
        stipend: data.stipend?.trim() || "Unpaid",
        duration: data.duration?.trim() || "3 Months",
        maxCredits: Number(data.maxCredits) || 4,
        deadline: parsedDeadline,
        requirements: data.requirements?.trim() || "Good communication and technical fundamentals.",
        description: data.description.trim(),
        status: "OPEN",
        createdById: user.id,
      },
    });

    revalidatePath("/internships");
    revalidatePath("/admin");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: "Internship posted successfully! It is now live for students to apply.",
    };
  } catch (error) {
    console.error("createInternshipAction error:", error);
    return {
      success: false,
      message: "Failed to publish internship. Please check the inputs and try again.",
    };
  }
}

export async function deleteInternshipAction(id: string) {
  try {
    const user = await requireAuth();
    if (user.role !== "ADMIN") {
      return { success: false, message: "Unauthorized." };
    }

    await prisma.internship.delete({
      where: { id },
    });

    revalidatePath("/internships");
    revalidatePath("/admin");

    return { success: true, message: "Internship listing removed." };
  } catch (error) {
    console.error("deleteInternshipAction error:", error);
    return { success: false, message: "Failed to delete internship." };
  }
}