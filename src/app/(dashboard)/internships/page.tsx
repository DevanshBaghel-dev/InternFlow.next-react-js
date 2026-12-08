export const instant = false;
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { formatDate } from "@/lib/utils";
import {
  Briefcase,
  MapPin,
  Clock,
  Award,
  Search,
  Building2,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";

export default async function InternshipsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; mode?: string }>;
}) {
  const user = await requireAuth();
  const params = await searchParams;
  const query = params?.q?.trim() || "";
  const modeFilter = params?.mode || "ALL";

  const internships = await prisma.internship.findMany({
    where: {
      AND: [
        query
          ? {
              OR: [
                { title: { contains: query } },
                { company: { contains: query } },
                { department: { contains: query } },
                { description: { contains: query } },
              ],
            }
          : {},
        modeFilter !== "ALL" &&
        (modeFilter === "REMOTE" ||
          modeFilter === "HYBRID" ||
          modeFilter === "ONSITE")
          ? { mode: modeFilter }
          : {},
      ],
    },
    include: {
      applications: {
        where: { studentId: user.id },
        select: { id: true, status: true },
      },
      _count: {
        select: { applications: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
          Experiential Learning Directory
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-slate-900 dark:text-white">
          Internship Explorer
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Search and filter internships eligible for semester credit your
          conversion.
        </p>
      </div>

      <Card className="border-stone-200/90 bg-white shadow-none dark:border-slate-800 dark:bg-slate-900">
        <CardContent className="pt-6">
          <form
            action="/internships"
            method="GET"
            className="flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                name="q"
                defaultValue={query}
                placeholder="Search by role, company, department, or skills..."
                className="bg-[#FAF8F5] pl-9 dark:bg-slate-950"
              />
            </div>

            <select
              name="mode"
              defaultValue={modeFilter}
              className="h-10 rounded-md border border-stone-300 bg-[#FAF8F5] px-3 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="ALL">All Work Modes</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
              <option value="ONSITE">On-Site</option>
            </select>

            <Button
              type="submit"
              className="bg-[#0F172A] text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              Search
            </Button>

            {(query || modeFilter !== "ALL") && (
              <Button asChild variant="outline">
                <Link href="/internships">Reset</Link>
              </Button>
            )}
          </form>
        </CardContent>
      </Card>

      {internships.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No matching internships found"
          description="Try clearing your search filters to see all available opportunities."
          actionLabel="Reset Filters"
          actionHref="/internships"
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {internships.map((internship: (typeof internships)[number]) => {
            const myApp = internship.applications[0];

            return (
              <Card
                key={internship.id}
                className="flex flex-col justify-between border-stone-200/90 bg-white shadow-none transition-all hover:border-emerald-700/50 dark:border-slate-800 dark:bg-slate-900"
              >
                <CardHeader className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="outline">{internship.department}</Badge>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-emerald-900/10 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <Award className="mr-1 h-3 w-3" />
                        {internship.maxCredits} Credits
                      </Badge>
                      <Badge variant="outline">{internship.mode}</Badge>
                    </div>
                  </div>

                  <div>
                    <CardTitle className="font-serif text-xl text-slate-900 dark:text-white">
                      {internship.title}
                    </CardTitle>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                      <Building2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                      {internship.company}
                    </p>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {internship.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#FAF8F5] p-3 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span className="truncate">{internship.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>{internship.duration}</span>
                    </div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {internship.stipend}
                    </div>
                    <div>Deadline: {formatDate(internship.deadline)}</div>
                  </div>

                  <div className="flex items-center justify-between border-t border-stone-100 pt-4 dark:border-slate-800">
                    {myApp ? (
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" />
                        Applied ({myApp.status})
                      </span>
                    ) : (
                      <span className="text-xs text-slate-500">
                        {internship._count.applications} applicant(s)
                      </span>
                    )}

                    <Button
                      asChild
                      size="sm"
                      className="gap-1.5 bg-[#0F172A] text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      <Link href={`/internships/${internship.id}`}>
                        {myApp ? "View Details" : "View & Apply"}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}