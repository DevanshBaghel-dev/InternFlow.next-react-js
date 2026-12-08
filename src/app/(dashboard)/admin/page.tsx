import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AdminWorkspace } from "@/components/admin/admin-workspace";

export const instant = false;

export const metadata = {
  title: "Admin Portal | InternFlow",
};

export default async function AdminPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  // Mutual Role Isolation
  if (session.user.role === "SUPERVISOR") {
    redirect("/supervisor");
  }
  if (session.user.role === "STUDENT") {
    redirect("/dashboard");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/login");
  }

  // Fetch full model objects from Prisma
  const [internships, applications, allStudents] = await Promise.all([
    prisma.internship.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.application.findMany({
      include: {
        student: true,
        internship: true,
      },
      orderBy: { appliedAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: "STUDENT" },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-8 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Admin Portal
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage system configurations, internships, and compliance.
        </p>
      </div>

      <AdminWorkspace
        internships={internships}
        applications={applications}
        students={allStudents}
        creditRate={30}
      />
    </div>
  );
}