import { PrismaPg } from "@prisma/adapter-pg";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { twoFactor, username } from "better-auth/plugins";
import { PrismaClient } from "../../generated/admin-db/client";

import { isValidNewPassword } from "./password-policy";

export const adminAuthPath = "/api/admin-auth";

export function createAdminAuth(bootstrap = false) {
  const { ADMIN_DATABASE_URL, ADMIN_DATABASE_CA, BETTER_AUTH_SECRET, BETTER_AUTH_URL } = process.env;
  if (!ADMIN_DATABASE_URL || !BETTER_AUTH_SECRET || BETTER_AUTH_SECRET.length < 32 ||
      !BETTER_AUTH_URL) {
    throw new Error("Missing or invalid admin configuration");
  }

  if (!bootstrap && process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    throw new Error("Admin authentication is disabled for this deployment");
  }

  const origin = new URL(BETTER_AUTH_URL);
  if (origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash) {
    throw new Error("BETTER_AUTH_URL must be a site origin");
  }
  const local = origin.protocol === "http:" && ["localhost", "127.0.0.1"].includes(origin.hostname);
  if (origin.protocol !== "https:" && (!local || (!bootstrap && process.env.NODE_ENV === "production"))) {
    throw new Error("Admin authentication requires HTTPS");
  }

  const databaseUrl = new URL(ADMIN_DATABASE_URL);
  if (!["postgresql:", "postgres:"].includes(databaseUrl.protocol) ||
      (!["localhost", "127.0.0.1"].includes(databaseUrl.hostname) &&
        (databaseUrl.searchParams.get("sslmode") !== "verify-full" ||
          databaseUrl.searchParams.has("uselibpqcompat") ||
          databaseUrl.searchParams.get("sslrootcert") === "system"))) {
    throw new Error("Remote admin database connections require sslmode=verify-full");
  }

  if (ADMIN_DATABASE_CA &&
      (databaseUrl.searchParams.has("sslrootcert") || databaseUrl.searchParams.get("sslmode") !== "verify-full")) {
    throw new Error("Use ADMIN_DATABASE_CA with sslmode=verify-full and without sslrootcert");
  }
  if (ADMIN_DATABASE_CA) databaseUrl.searchParams.delete("sslmode");

  const adapter = new PrismaPg({
    connectionString: databaseUrl.toString(),
    ...(ADMIN_DATABASE_CA ? { ssl: { ca: ADMIN_DATABASE_CA, rejectUnauthorized: true } } : {}),
    max: 2,
    connectionTimeoutMillis: 5_000,
  }, { schema: "portfolio_admin" });
  const prisma = new PrismaClient({ adapter });

  async function findOwner() {
    const users = await prisma.user.findMany({
      take: 2,
      select: { id: true, username: true, twoFactorEnabled: true, twoFactors: { where: { verified: true }, select: { id: true } } },
    });
    const owner = users[0];
    return users.length === 1 && owner?.twoFactorEnabled && owner.twoFactors.length === 1 ? owner : null;
  }

  const auth = betterAuth({
    baseURL: origin.origin,
    basePath: adminAuthPath,
    secret: BETTER_AUTH_SECRET,
    database: prismaAdapter(prisma, { provider: "postgresql" }),
    emailAndPassword: { enabled: true, disableSignUp: !bootstrap, minPasswordLength: 16, maxPasswordLength: 128 },
    session: { expiresIn: 8 * 60 * 60, disableSessionRefresh: true },
    advanced: {
      cookiePrefix: "portfolio-admin",
      useSecureCookies: origin.protocol === "https:",
      defaultCookieAttributes: { httpOnly: true, sameSite: "strict" },
      ipAddress: { ipAddressHeaders: process.env.VERCEL ? ["x-vercel-forwarded-for"] : [] },
    },
    rateLimit: {
      enabled: !bootstrap,
      storage: "database",
      window: 60,
      max: 30,
      customRules: {
        "/sign-in/username": { window: 60, max: 5 },
        "/change-password": { window: 60, max: 5 },
        "/two-factor/verify-totp": { window: 60, max: 5 },
      },
    },
    plugins: [username({ immutableUsername: true, minUsernameLength: 3, maxUsernameLength: 32 }), twoFactor({ issuer: "Portfolio admin" })],
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (!bootstrap && ctx.path === "/sign-in/username") {
          const owner = await findOwner();
          const submittedUsername = ctx.body?.username;
          if (!owner?.username || typeof submittedUsername !== "string" || submittedUsername.toLowerCase() !== owner.username) {
            throw new APIError("UNAUTHORIZED", { message: "Sign-in failed" });
          }
        }
        if (!bootstrap && ctx.path === "/change-password") {
          if (!isValidNewPassword(ctx.body?.newPassword)) {
            throw new APIError("BAD_REQUEST", { message: "The new password does not meet the requirements" });
          }
          if (ctx.body?.revokeOtherSessions !== true) {
            throw new APIError("BAD_REQUEST", { message: "Other sessions must be revoked" });
          }
        }
        if (ctx.path === "/two-factor/verify-totp" && ctx.body?.trustDevice) {
          throw new APIError("BAD_REQUEST", { message: "Trusted devices are disabled" });
        }
      }),
    },
  });

  return { auth, prisma, findOwner, origin: origin.origin };
}
