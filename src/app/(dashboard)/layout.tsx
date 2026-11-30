import { Suspense } from "react";
import { connection } from "next/server";
import { requireAuth } from "@/lib/auth-helpers";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
export const instant = false;
async function AuthenticatedDashboardContent({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const user = await requireAuth();

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-slate-950 flex flex-col md:flex-row text-slate-900 dark:text-slate-100">
      {/* Navigation Sidebar */}
      <Sidebar userRole={user.role} />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          user={{
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          }}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] dark:bg-slate-950 flex items-center justify-center text-xs text-slate-500">
          Loading workspace...
        </div>
      }
    >
      <AuthenticatedDashboardContent>{children}</AuthenticatedDashboardContent>
    </Suspense>
  );
}