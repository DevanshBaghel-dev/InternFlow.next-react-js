import { DefaultSession } from "next-auth";

export type Role = "STUDENT" | "SUPERVISOR" | "ADMIN";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }

  interface User {
    role?: Role | string;
  }
}

export type ActionResponse<T = undefined> = {
  success: boolean;
  message: string;
  data?: T;
};

/**
 * Safely extracts an error message from an unknown catch variable without using `any`.
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}