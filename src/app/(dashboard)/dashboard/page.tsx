import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Suspense } from "react";
import { HoursChart } from "@/components/dashboard/hours-chart";
import { StudentProfileCard } from "@/components/dashboard/student-profile-card";
import {
  Briefcase,
  Clock,
  Award,
  CheckCircle2,
  Calendar,
} from "lucide-react";

export const instant = false;

export const metadata = {
  title: "Student Dashboard | InternFlow",
};

interface WorkLogRecord {
  id: string;
  date: Date;
  hours: number;
  description: string;
  status: string;
}

interface EvaluationRecord {
  id: string;
  rating: number | null;
}

async function DashboardContent({ userId }: { userId: string }) {
  const [currentUser, applications, workLogs, evaluations] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        rollNumber: true,
        branch: true,
      },
    }),
    prisma.application.findMany({
      where: { studentId: userId },
      include: { internship: true },
      orderBy: { appliedAt: "desc" },
    }),
    prisma.workLog.findMany({
      where: { studentId: userId },
      orderBy: { date: "desc" },
    }),
    prisma.evaluation.findMany({
      where: { studentId: userId },
      orderBy: { id: "desc" },
    }),
  ]);

  const hoursPerCredit = 30; // NEP 2020 Standard: 30 Hours = 1 Academic Credit

  const totalVerifiedHours = workLogs
    .filter((log: WorkLogRecord) => log.status === "VERIFIED")
    .reduce((sum: number, log: WorkLogRecord) => sum + log.hours, 0);

  const pendingHours = workLogs
    .filter((log: WorkLogRecord) => log.status === "PENDING")
    .reduce((sum: number, log: WorkLogRecord) => sum + log.hours, 0);

  const earnedCredits = Math.floor(totalVerifiedHours / hoursPerCredit);

  const avgRating =
    evaluations.length > 0
      ? (
          evaluations.reduce(
            (sum: number, ev: EvaluationRecord) => sum + (ev.rating || 0),
            0
          ) / evaluations.length
        ).toFixed(1)
      : "N/A";

  const chartData = [6, 5, 4, 3, 2, 1, 0].map((daysAgo: number) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    const dateStr = d.toISOString().split("T")[0];
    const dayHours = workLogs
      .filter(
        (log: WorkLogRecord) =>
          new Date(log.date).toISOString().split("T")[0] === dateStr
      )
      .reduce((sum: number, log: WorkLogRecord) => sum + log.hours, 0);

    return {
      name: d.toLocaleDateString("en-US", { weekday: "short" }),
      hours: dayHours,
    };
  });

  return (
    <div className="space-y-6">
      {/* 1. Student Academic Profile on Top */}
      {currentUser && <StudentProfileCard initialUser={currentUser} />}

      {/* 2. Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-semibold uppercase">Applications</span>
            <Briefcase className="h-5 w-5 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-2">
            {applications.length}
          </div>
          <p className="text-xs text-zinc-400 mt-1">Submitted applications</p>
        </div>

        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-semibold uppercase">Verified Hours</span>
            <Clock className="h-5 w-5 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-2">
            {totalVerifiedHours} hrs
          </div>
          <p className="text-xs text-amber-500 mt-1">{pendingHours} hrs pending approval</p>
        </div>

        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-semibold uppercase">Earned Credits</span>
            <Award className="h-5 w-5 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-2">
            {earnedCredits}
          </div>
          <p className="text-xs text-zinc-400 mt-1">1 Credit = {hoursPerCredit} Hours</p>
        </div>

        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-semibold uppercase">Supervisor Rating</span>
            <CheckCircle2 className="h-5 w-5 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-2">
            {avgRating} {avgRating !== "N/A" ? "/ 5.0" : ""}
          </div>
          <p className="text-xs text-zinc-400 mt-1">Based on {evaluations.length} evaluation(s)</p>
        </div>
      </div>

      {/* 3. Hours Chart */}
      <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
        <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm mb-4">
          Weekly Logged Working Hours
        </h3>
        <HoursChart data={chartData} />
      </div>

      {/* 4. Recent Work Logs */}
      <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
        <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm mb-4">
          Recent Timesheet Entries
        </h3>
        {workLogs.length === 0 ? (
          <p className="text-xs text-zinc-400 py-4 text-center">No timesheets logged yet.</p>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {workLogs.slice(0, 5).map((log: WorkLogRecord) => (
              <div key={log.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-medium text-zinc-800 dark:text-zinc-200">
                    {log.description || "Work session"}
                  </p>
                  <p className="text-zinc-400 mt-0.5 flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(log.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{log.hours} hrs</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      log.status === "VERIFIED"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : log.status === "REJECTED"
                        ? "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                    }`}
                  >
                    {log.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  // Strict Role Isolation: Administrator and Supervisor cannot access this dashboard
  if (session.user.role === "ADMIN") {
    redirect("/admin");
  }
  if (session.user.role === "SUPERVISOR") {
    redirect("/supervisor");
  }
  if (session.user.role !== "STUDENT") {
    redirect("/login");
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Student Internship Dashboard
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Track logged work hours, Credit progress, and supervisor reviews.
        </p>
      </div>

      <Suspense fallback={<div className="p-8 text-sm text-zinc-400">Loading student analytics...</div>}>
        <DashboardContent userId={session.user.id} />
      </Suspense>
    </div>
  );
}