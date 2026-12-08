"use server";

import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { signIn } from "@/auth";
import { User, Role } from "@prisma/client";

type UserWithPassword = User & {
  password?: string | null;
};

// Helper to check if an error is Next.js's internal redirect symbol
function isRedirectError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string" &&
    (error as { digest: string }).digest.includes("NEXT_REDIRECT")
  );
}

/**
 * Registers a new user in SQLite and logs them in.
 */
export async function registerUserAction(data: {
  name: string;
  email: string;
  password: string;
}) {
  try {
    const normalizedEmail = data.email.trim().toLowerCase();
    const trimmedName = data.name.trim();

    if (!trimmedName || trimmedName.length < 2) {
      return {
        success: false,
        message: "Please enter your full name (at least 2 characters).",
      };
    }

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return {
        success: false,
        message: "Please enter a valid email address.",
      };
    }

    if (!data.password || data.password.length < 6) {
      return {
        success: false,
        message: "Password must be at least 6 characters long.",
      };
    }

    const existingUser = (await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })) as UserWithPassword | null;

    const hashedPassword = hashPassword(data.password);

    if (existingUser && existingUser.password) {
      const matchesExisting = verifyPassword(
        data.password,
        existingUser.password
      );
      if (matchesExisting) {
        try {
          await signIn("credentials", {
            email: normalizedEmail,
            password: data.password,
            redirectTo: "/dashboard",
          });
        } catch (err) {
          if (isRedirectError(err)) throw err;
        }
        return {
          success: true,
          message: "Account verified! Redirecting to dashboard...",
          redirectUrl: "/dashboard",
        };
      }

      return {
        success: false,
        message:
          "An account with this email already exists. Please sign in instead.",
      };
    }

    if (existingUser && !existingUser.password) {
      const updateData = {
        name: existingUser.name || trimmedName,
        password: hashedPassword,
        emailVerified: new Date(),
      } as unknown as Parameters<typeof prisma.user.update>[0]["data"];

      await prisma.user.update({
        where: { id: existingUser.id },
        data: updateData,
      });
    } else {
      const createData = {
        name: trimmedName,
        email: normalizedEmail,
        password: hashedPassword,
        role: "STUDENT",
        institution: "Institute of Engineering & Technology",
        emailVerified: new Date(),
      } as unknown as Parameters<typeof prisma.user.create>[0]["data"];

      await prisma.user.create({
        data: createData,
      });
    }

    try {
      await signIn("credentials", {
        email: normalizedEmail,
        password: data.password,
        redirectTo: "/dashboard",
      });
    } catch (err) {
      if (isRedirectError(err)) throw err;
    }

    return {
      success: true,
      message: "Account created successfully! Redirecting to dashboard...",
      redirectUrl: "/dashboard",
    };
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    console.error("Registration error:", error);
    return {
      success: false,
      message: "Something went wrong while creating your account.",
    };
  }
}

/**
 * Logs in with Email, Password, and verifies the selected Role.
 */
export async function loginWithPasswordAction(data: {
  email: string;
  password: string;
  expectedRole?: Role;
}) {
  try {
    const normalizedEmail = data.email.trim().toLowerCase();

    if (!normalizedEmail || !data.password) {
      return {
        success: false,
        message: "Please enter both your email and password.",
      };
    }

    const user = (await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })) as UserWithPassword | null;

    if (!user) {
      return {
        success: false,
        message:
          "No account found with this email. Please check your email or create an account.",
      };
    }

    // Role verification
    if (data.expectedRole && user.role !== data.expectedRole) {
      const roleName =
        user.role.charAt(0) + user.role.slice(1).toLowerCase();
      return {
        success: false,
        message: `This account is registered as a ${roleName}. Please select '${roleName}' from the dropdown.`,
      };
    }

    if (!user.password) {
      return {
        success: false,
        message:
          "No password set for this account yet. Click 'Forgot password?' or sign in with Google.",
      };
    }

    const isPasswordValid = verifyPassword(data.password, user.password);

    if (!isPasswordValid) {
      return {
        success: false,
        message: "Incorrect password. Please try again.",
      };
    }

    // Choose destination based on role
    const redirectUrl =
      user.role === "ADMIN"
        ? "/admin"
        : user.role === "SUPERVISOR"
        ? "/supervisor"
        : "/dashboard";

    try {
      await signIn("credentials", {
        email: normalizedEmail,
        password: data.password,
        redirectTo: redirectUrl,
      });
    } catch (err) {
      if (isRedirectError(err)) {
        throw err;
      }
    }

    return {
      success: true,
      message: "Welcome back! Redirecting...",
      redirectUrl,
    };
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    console.error("Login error:", error);
    return {
      success: false,
      message: "Unable to sign in right now. Please try again.",
    };
  }
}

/**
 * Generates a 6-digit OTP and sends it to the user's email for password reset.
 */
export async function sendPasswordResetOtpAction(email: string) {
  try {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return {
        success: false,
        message: "Please enter a valid email address.",
      };
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      return {
        success: false,
        message: "No account found with this email address.",
      };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.verificationToken.deleteMany({
      where: { identifier: normalizedEmail },
    });

    await prisma.verificationToken.create({
      data: {
        identifier: normalizedEmail,
        token: otp,
        expires: expiresAt,
      },
    });

    let emailSent = false;
    if (process.env.AUTH_RESEND_KEY) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.AUTH_RESEND_KEY}`,
          },
          body: JSON.stringify({
            from:
              process.env.EMAIL_FROM || "InternFlow <onboarding@resend.dev>",
            to: [normalizedEmail],
            subject: "Your InternFlow Password Reset Code",
            html: `
              <div style="font-family: Arial, sans-serif; padding: 24px; background-color: #FAF8F5; color: #0F172A;">
                <h2 style="color: #3B7A57;">InternFlow Password Reset</h2>
                <p>Hello ${user.name || "Student"},</p>
                <p>You requested to reset your password. Use the 6-digit OTP code below:</p>
                <div style="font-size: 28px; font-weight: bold; letter-spacing: 4px; padding: 12px 24px; background: #E2E8F0; display: inline-block; border-radius: 8px; margin: 16px 0;">
                  ${otp}
                </div>
                <p>This code expires in 15 minutes.</p>
                <p style="color: #64748B; font-size: 12px;">If you did not request this, please ignore this email.</p>
              </div>
            `,
          }),
        });

        if (res.ok) emailSent = true;
      } catch (err) {
        console.warn("Resend email note:", err);
      }
    }

    return {
      success: true,
      message: emailSent
        ? `OTP sent to ${normalizedEmail}. Please check your inbox.`
        : `OTP generated successfully! Check your email.`,
      devOtp: process.env.NODE_ENV !== "production" ? otp : undefined,
    };
  } catch (error) {
    console.error("sendPasswordResetOtpAction error:", error);
    return {
      success: false,
      message: "Failed to send reset code. Please try again.",
    };
  }
}

/**
 * Verifies the OTP and updates the user's password in SQLite.
 */
export async function verifyOtpAndResetPasswordAction(data: {
  email: string;
  otp: string;
  newPassword: string;
}) {
  try {
    const normalizedEmail = data.email.trim().toLowerCase();
    const trimmedOtp = data.otp.trim();

    if (!normalizedEmail || !trimmedOtp || !data.newPassword) {
      return {
        success: false,
        message: "Please fill in all fields (Email, OTP, and New Password).",
      };
    }

    if (data.newPassword.length < 6) {
      return {
        success: false,
        message: "New password must be at least 6 characters long.",
      };
    }

    const record = await prisma.verificationToken.findFirst({
      where: {
        identifier: normalizedEmail,
        token: trimmedOtp,
        expires: { gt: new Date() },
      },
    });

    if (!record) {
      return {
        success: false,
        message: "Invalid or expired OTP code. Please request a new one.",
      };
    }

    const hashedPassword = hashPassword(data.newPassword);

    await prisma.user.update({
      where: { email: normalizedEmail },
      data: {
        password: hashedPassword,
      },
    });

    await prisma.verificationToken.deleteMany({
      where: { identifier: normalizedEmail },
    });

    return {
      success: true,
      message: "Password reset successful! You can now sign in.",
    };
  } catch (error) {
    console.error("verifyOtpAndResetPasswordAction error:", error);
    return {
      success: false,
      message: "Failed to reset password. Please try again.",
    };
  }
}

/**
 * Server action for Google OAuth.
 */
export async function signInWithGoogleAction() {
  await signIn("google", { redirectTo: "/dashboard" });
}