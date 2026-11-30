import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import SupervisorWorkspace from "@/components/supervisor/supervisor-workspace";

export const instant = false;

export default async function SupervisorPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  // Enforce mutual role isolation
  if (session.user.role !== "SUPERVISOR" && session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Include student and internship relations, order by appliedAt
  const applications = await prisma.application.findMany({
    include: {
      student: true,
      internship: true,
    },
    orderBy: { appliedAt: "desc" },
  });

  const workLogs = await prisma.workLog.findMany({
    include: {
      student: true,
      internship: true,
    },
    orderBy: { date: "desc" },
  });

  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    orderBy: { name: "asc" },
  });

  return (
    <SupervisorWorkspace
      initialApplications={applications}
      applications={applications}
      initialWorkLogs={workLogs}
      workLogs={workLogs}
      students={students}
    />
  );
}