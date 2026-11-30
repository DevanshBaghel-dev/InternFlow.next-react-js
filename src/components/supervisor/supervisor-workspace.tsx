"use client";

import { useState } from "react";
import { ApplicationStatus, WorkLogStatus } from "@prisma/client";
import {
  CheckCircle,
  XCircle,
  Clock,
  FileCheck,
  Star,
  Award,
  Calendar,
  Building,
} from "lucide-react";
import { updateApplicationStatusAction } from "@/actions/application.actions";
import { verifyWorkLogAction } from "@/actions/worklog.actions";
import { submitEvaluationAction } from "@/actions/evaluation.actions";

export interface SupervisorWorkspaceProps {
  applications: Array<{
    id: string;
    status: ApplicationStatus;
    appliedAt: Date;
    student: {
      id: string;
      name: string | null;
      email: string | null;
    };
    internship: {
      id: string;
      title: string;
      company: string;
      maxCredits?: number;
      credits?: number;
    };
  }>;
  workLogs: Array<{
    id: string;
    studentId: string;
    internshipId: string;
    date: Date;
    hours: number;
    description: string;
    status: WorkLogStatus;
    student: {
      id: string;
      name: string | null;
      email: string | null;
    };
    internship: {
      id: string;
      title: string;
      company: string;
    };
  }>;
  students: Array<{
    id: string;
    name: string | null;
    email: string | null;
  }>;
}

export function SupervisorWorkspace({
  applications: initialApplications,
  workLogs: initialWorkLogs,
  students,
}: SupervisorWorkspaceProps) {
  const [applications, setApplications] = useState(initialApplications);
  const [workLogs, setWorkLogs] = useState(initialWorkLogs);

  const [activeTab, setActiveTab] = useState<"applications" | "timesheets" | "evaluations">("applications");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Evaluation Form States
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || "");
  const [rating, setRating] = useState(5);
  const [technicalScore, setTechnicalScore] = useState(85);
  const [attendanceScore, setAttendanceScore] = useState(90);
  const [remarks, setRemarks] = useState("");
  const [recommendation, setRecommendation] = useState("AWARD_FULL_CREDITS");

  // Application Decision
  const handleApplicationDecision = async (applicationId: string, status: ApplicationStatus) => {
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const res = await updateApplicationStatusAction({
        applicationId,
        status,
      });

      if (res.success) {
        setApplications(
          applications.map((app) =>
            app.id === applicationId ? { ...app, status } : app
          )
        );
        setMessage(res.message);
      } else {
        setError(res.message || res.error || "Failed to update application decision.");
      }
    } catch {
      setError("An unexpected error occurred while processing application.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Timesheet Verification
  const handleVerifyWorkLog = async (logId: string, status: WorkLogStatus) => {
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const res = await verifyWorkLogAction({
        logId,
        status,
      });

      if (res.success) {
        setWorkLogs(
          workLogs.map((log) =>
            log.id === logId ? { ...log, status } : log
          )
        );
        setMessage(res.message);
      } else {
        setError(res.message || res.error || "Failed to verify work log entry.");
      }
    } catch {
      setError("An error occurred during timesheet verification.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Credit Evaluation
  const handleSubmitEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const res = await submitEvaluationAction({
        studentId: selectedStudentId,
        rating,
        technicalScore,
        workEthicScore: attendanceScore,
        feedback: remarks,
        recommendation,
      });

      if (res.success) {
        setMessage("Credit Evaluation saved and submitted.");
        setRemarks("");
      } else {
        setError(res.error || "Failed to submit credit evaluation.");
      }
    } catch {
      setError("An error occurred during evaluation submission.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Alert Notices */}
      {message && (
        <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 text-sm border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
          <span>{message}</span>
          <button onClick={() => setMessage(null)} className="font-bold ml-4">✕</button>
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 text-sm border border-rose-200 dark:border-rose-800 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="font-bold ml-4">✕</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
        <button
          onClick={() => setActiveTab("applications")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            activeTab === "applications"
              ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
              : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          }`}
        >
          <FileCheck className="h-4 w-4" />
          Review Applications ({applications.filter((a) => a.status === "PENDING").length})
        </button>

        <button
          onClick={() => setActiveTab("timesheets")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            activeTab === "timesheets"
              ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
              : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          }`}
        >
          <Clock className="h-4 w-4" />
          Verify Learning Timesheets ({workLogs.filter((w) => w.status === "PENDING").length})
        </button>

        <button
          onClick={() => setActiveTab("evaluations")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            activeTab === "evaluations"
              ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
              : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          }`}
        >
          <Award className="h-4 w-4" />
          Credit Evaluations
        </button>
      </div>

      {/* Applications Review */}
      {activeTab === "applications" && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            Pending Student Applications
          </h2>

          <div className="divide-y divide-zinc-200 dark:divide-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
            {applications.length === 0 ? (
              <p className="p-8 text-center text-sm text-zinc-400">No applications in queue.</p>
            ) : (
              applications.map((app) => (
                <div key={app.id} className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-zinc-900 dark:text-zinc-100">
                        {app.student.name || "Student"}
                      </span>
                      <span className="text-xs text-zinc-400">({app.student.email})</span>
                    </div>
                    <p className="text-xs text-zinc-500 mt-1 flex items-center gap-1">
                      <Building className="h-3 w-3" />
                      Applied for <strong>{app.internship.title}</strong> at {app.internship.company}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Submitted on {new Date(app.appliedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        app.status === "ACCEPTED"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                          : app.status === "REJECTED"
                          ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}
                    >
                      {app.status}
                    </span>

                    {app.status === "PENDING" && (
                      <div className="flex items-center gap-2">
                        <button
                          disabled={isSubmitting}
                          onClick={() => handleApplicationDecision(app.id, ApplicationStatus.ACCEPTED)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          disabled={isSubmitting}
                          onClick={() => handleApplicationDecision(app.id, ApplicationStatus.REJECTED)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Timesheet Verification */}
      {activeTab === "timesheets" && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            Work Log Verification Queue
          </h2>

          <div className="divide-y divide-zinc-200 dark:divide-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
            {workLogs.length === 0 ? (
              <p className="p-8 text-center text-sm text-zinc-400">No timesheets submitted for verification.</p>
            ) : (
              workLogs.map((log) => (
                <div key={log.id} className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-zinc-900 dark:text-zinc-100">
                        {log.student.name || "Student"}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        {log.hours} Hours Logged
                      </span>
                    </div>

                    <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1.5 whitespace-pre-line font-medium">
                      {log.description}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-zinc-400 mt-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(log.date).toLocaleDateString()}
                      </span>
                      <span>•</span>
                      <span>{log.internship.company}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        log.status === "VERIFIED"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                          : log.status === "REJECTED"
                          ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}
                    >
                      {log.status}
                    </span>

                    {log.status === "PENDING" && (
                      <div className="flex items-center gap-2">
                        <button
                          disabled={isSubmitting}
                          onClick={() => handleVerifyWorkLog(log.id, WorkLogStatus.VERIFIED)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> Verify
                        </button>
                        <button
                          disabled={isSubmitting}
                          onClick={() => handleVerifyWorkLog(log.id, WorkLogStatus.REJECTED)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Credit Evaluation Tab */}
      {activeTab === "evaluations" && (
        <div className="max-w-2xl p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Submit Performance Evaluation
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Grade student technical milestones, attendance, and work ethic for credit mapping.
            </p>
          </div>

          <form onSubmit={handleSubmitEvaluation} className="space-y-4">
            <div>
              <label className="text-xs font-semibold">Select Student</label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent text-sm"
              >
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name || "Student"} ({st.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 text-amber-500" />
                  Overall Rating (1➡️5)
                </label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold">Technical Score (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={technicalScore}
                  onChange={(e) => setTechnicalScore(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold">Attendance Score (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={attendanceScore}
                  onChange={(e) => setAttendanceScore(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold">Supervisor Recommendation</label>
              <select
                value={recommendation}
                onChange={(e) => setRecommendation(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent text-sm"
              >
                <option value="AWARD_FULL_CREDITS">Award Full Academic Credits 💯</option>
                <option value="AWARD_PARTIAL_CREDITS">Award Partial Academic Credits 📈</option>
                <option value="REVISE_HOURS">Require More Working Hours ⏰</option>
                <option value="UNSATISFACTORY">Unsatisfactory - No Credits ❌</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold">Supervisor Feedback & Observations</label>
              <textarea
                rows={3}
                required
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Detail technical competence, domain contributions, and viva readiness..."
                className="w-full mt-1 px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || students.length === 0}
              className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-sm transition"
            >
              {isSubmitting ? "Submitting Evaluation..." : "Submit Academic Evaluation"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}