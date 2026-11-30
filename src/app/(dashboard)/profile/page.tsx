export const instant = false;

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ProfileForm from "@/components/profile/profile-form";
import { formatSemesterToYear } from "@/lib/academic-utils";

export default async function StudentProfilePage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  // Strict role isolation: Admin and Supervisor cannot access student profile
  if (session.user.role === "ADMIN") {
    redirect("/admin");
  }
  if (session.user.role === "SUPERVISOR") {
    redirect("/supervisor");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      rollNumber: true,
      branch: true,
      semester: true,
      institution: true,
    },
  });

  if (!dbUser) {
    redirect("/login");
  }

  const acceptedApplications = await prisma.application.findMany({
    where: { studentId: session.user.id, status: "ACCEPTED" },
    include: { internship: { select: { maxCredits: true } } },
  });
  const earnedCredits = acceptedApplications.reduce(
    (acc, app) => acc + (app.internship?.maxCredits ?? 0),
    0
  );

  const profileData = {
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    role: dbUser.role,
    rollNumber: dbUser.rollNumber,
    branch: dbUser.branch,
    academicYear: formatSemesterToYear(dbUser.semester),
    college: dbUser.institution,
    institution: dbUser.institution,
    earnedCredits,
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          Academic Profile
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Manage your student credentials, Credit tracker and academic verification details.
        </p>
      </div>

      <ProfileForm user={profileData} />
    </div>
  );
}