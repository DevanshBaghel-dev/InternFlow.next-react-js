import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { SupervisorWorkspace } from "@/components/supervisor/supervisor-workspace";

export const instant = false;

export const metadata = {
  title: "Supervisor Workspace | InternFlow",
};

export default async function SupervisorPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  // Mutual Role Isolation
  if (session.user.role === "ADMIN") {
    redirect("/admin");
  }
  if (session.user.role === "STUDENT") {
    redirect("/dashboard");
  }
  if (session.user.role !== "SUPERVISOR") {
    redirect("/login");
  }

  // Fetch supervisor review queues with correct schema field: maxCredits
  const [pendingApplications, pendingWorkLogs, allStudents] = await Promise.all([
    prisma.application.findMany({
      include: {
        student: {
          select: { id: true, name: true, email: true },
        },
        internship: {
          select: { id: true, title: true, company: true, maxCredits: true },
        },
      },
      orderBy: { appliedAt: "desc" },
    }),
    prisma.workLog.findMany({
      include: {
        student: {
          select: { id: true, name: true, email: true },
        },
        internship: {
          select: { id: true, title: true, company: true },
        },
      },
      orderBy: { date: "desc" },
    }),
    prisma.user.findMany({
      where: { role: "STUDENT" },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-8 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Supervisor Workspace
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review student internship applications, verify logged work hours and complete credit evaluations.
        </p>
      </div>

      <SupervisorWorkspace
        applications={pendingApplications}
        workLogs={pendingWorkLogs}
        students={allStudents}
      />
    </div>
  );
}