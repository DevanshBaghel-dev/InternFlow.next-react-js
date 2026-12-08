import { auth } from "@/auth";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AuthSessionData extends AuthUser {
  user: AuthUser;
}

/**
 * Ensures the user is logged in before running a protected page or Server Action.
 * Redirects to /login if no valid session exists.
 *
 * Returns user fields both directly (id, name, email, role) and nested (user.id, etc.)
 * so all dashboard pages and server actions work seamlessly without type errors.
 */
export async function requireAuth(): Promise<AuthSessionData> {
  const session = await auth();

  if (!session || !session.user || !session.user.id) {
    redirect("/login");
  }

  const userRole = ((session.user as { role?: Role }).role || "STUDENT") as Role;

  const authUser: AuthUser = {
    id: session.user.id,
    name: session.user.name || "Student",
    email: session.user.email || "",
    role: userRole,
  };

  return {
    ...authUser,
    user: authUser,
  };
}

/**
 * Ensures the logged-in user has one of the allowed roles (e.g., ADMIN or SUPERVISOR).
 */
export async function requireRole(allowedRoles: Role[]): Promise<AuthSessionData> {
  const authData = await requireAuth();

  if (!allowedRoles.includes(authData.role)) {
    redirect("/dashboard");
  }

  return authData;
}