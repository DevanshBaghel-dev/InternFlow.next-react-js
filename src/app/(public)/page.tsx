import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  CheckCircle2,
  Clock,
  Award,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export default function PublicLandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAF8F5] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold tracking-wide">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Academic Credit Mapping Platform</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-serif tracking-tight text-slate-900 dark:text-white leading-[1.15]">
            Transform Real-World Internships into{" "}
            <span className="text-[#166534] dark:text-emerald-400 underline decoration-emerald-300/40 dark:decoration-emerald-500/30">
              Verified Academic Credits
            </span>
          </h1>

          {/* Subheadline */}
          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            InternFlow is an institutional platform designed to log daily work hours,
            facilitate supervisor evaluations, and seamlessly map verified work
            experience to degree credit requirements.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4">
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#166534] hover:bg-[#14532d] text-white text-sm font-semibold tracking-wide transition shadow-sm hover:shadow"
            >
              Sign in to Portal
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold tracking-wide transition"
            >
              Create Student Account
            </Link>
          </div>

          {/* Feature Highlights beneath CTAs */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#166534] dark:text-emerald-400" />
              Formula-based Credit Engine (10h = 1 Credit)
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#166534] dark:text-emerald-400" />
              Supervisor Verification & Feedback
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#166534] dark:text-emerald-400" />
              Admin Curriculum Oversight
            </span>
          </div>
        </div>
      </section>

      {/* 2. STATS BANNER */}
      <section className="bg-white dark:bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="p-4">
            <div className="text-3xl sm:text-4xl font-bold font-serif text-[#166534] dark:text-emerald-400">
              500+
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Registered Students
            </p>
          </div>
          <div className="p-4">
            <div className="text-3xl sm:text-4xl font-bold font-serif text-slate-900 dark:text-white">
              14,500+
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Verified Work Hours
            </p>
          </div>
          <div className="p-4">
            <div className="text-3xl sm:text-4xl font-bold font-serif text-[#166534] dark:text-emerald-400">
              480+
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Academic Credits Awarded
            </p>
          </div>
          <div className="p-4">
            <div className="text-3xl sm:text-4xl font-bold font-serif text-slate-900 dark:text-white">
              100%
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Transparent Audit Trail
            </p>
          </div>
        </div>
      </section>

      {/* 3. PLATFORM CAPABILITIES */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <h2 className="text-xs font-bold tracking-widest text-[#166534] dark:text-emerald-400 uppercase">
            Integrated Institutional System
          </h2>
          <h3 className="text-2xl sm:text-3xl font-bold font-serif text-slate-900 dark:text-white mt-2">
            Everything Required for Internship Governance
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
            Eliminate loose paper logbooks and manual sign-offs with an all-in-one digital workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-[#166534] dark:text-emerald-400 flex items-center justify-center mb-4">
              <Clock className="h-5 w-5" />
            </div>
            <h4 className="text-base font-bold font-serif text-slate-900 dark:text-white mb-2">
              Daily Work Logs
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Students record daily tasks, hours worked, and skills utilized. Entries are categorized and queued for supervisor review.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
            <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
              <Award className="h-5 w-5" />
            </div>
            <h4 className="text-base font-bold font-serif text-slate-900 dark:text-white mb-2">
              Credit Mapping Formula
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Verified hours automatically convert into academic credits according to configurable institutional guidelines (default 10 hrs/credit).
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
            <div className="h-10 w-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h4 className="text-base font-bold font-serif text-slate-900 dark:text-white mb-2">
              Role-Based Portals
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Dedicated interfaces for Students, Industry Supervisors, and Academic Admins to maintain data integrity and compliance.
            </p>
          </div>
        </div>
      </section>

      {/* 4. WORKFLOW: HOW IT WORKS */}
      <section className="bg-white dark:bg-slate-900 py-16 md:py-24 px-4 sm:px-6 lg:px-8 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold tracking-widest text-[#166534] dark:text-emerald-400 uppercase">
              End-to-End Workflow
            </h2>
            <h3 className="text-2xl sm:text-3xl font-bold font-serif text-slate-900 dark:text-white mt-2">
              Four Steps from Application to Credits
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            {/* Step 1 */}
            <div className="p-5 rounded-2xl bg-[#FAF8F5] dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
              <span className="text-xs font-bold font-mono text-[#166534] dark:text-emerald-400">
                01
              </span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-2 mb-1">
                Explore & Apply
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Browse approved opportunities by mode (Remote, Hybrid, Onsite) and apply with your profile.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-5 rounded-2xl bg-[#FAF8F5] dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
              <span className="text-xs font-bold font-mono text-[#166534] dark:text-emerald-400">
                02
              </span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-2 mb-1">
                Log Daily Tasks
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Submit regular work entries detailing hours completed and project deliverables.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-5 rounded-2xl bg-[#FAF8F5] dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
              <span className="text-xs font-bold font-mono text-[#166534] dark:text-emerald-400">
                03
              </span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-2 mb-1">
                Supervisor Approval
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Industry mentors verify hours, provide comments, and rate technical competencies.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-5 rounded-2xl bg-[#FAF8F5] dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
              <span className="text-xs font-bold font-mono text-[#166534] dark:text-emerald-400">
                04
              </span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-2 mb-1">
                Earn Degree Credits
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Verified hours directly translate to official semester credits on your student transcript.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CALL TO ACTION FOOTER BANNER */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <div className="bg-[#166534] text-white rounded-3xl p-8 sm:p-12 shadow-xl">
          <GraduationCap className="h-12 w-12 mx-auto mb-4 text-emerald-200" />
          <h2 className="text-2xl sm:text-3xl font-bold font-serif mb-3">
            Ready to Begin Your Credit-Mapped Internship?
          </h2>
          <p className="max-w-xl mx-auto text-xs sm:text-sm text-emerald-100 leading-relaxed mb-6">
            Access your university portal, submit daily hours, and ensure your industrial training counts toward graduation.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/login"
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-white text-[#166534] text-xs font-bold tracking-wide hover:bg-emerald-50 transition"
            >
              Sign In to Your Account
            </Link>
            <Link
              href="/register"
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#14532d] border border-emerald-500 text-white text-xs font-semibold tracking-wide hover:bg-[#0f3d21] transition"
            >
              Register as New Student
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}