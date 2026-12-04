import { getAdminAuth, getAdminSession } from "@/app/desk/auth";
import { adminAuthPath } from "@/lib/admin/config";

export const runtime = "nodejs";

const publicActions = new Set(["sign-in/username", "two-factor/verify-totp", "sign-out", "change-password"]);
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

const configurationErrors = new Map([
  ["Missing or invalid admin configuration", "invalid_admin_environment"],
  ["Admin authentication is disabled for this deployment", "non_production_deployment"],
  ["BETTER_AUTH_URL must be a site origin", "invalid_auth_origin"],
  ["Admin authentication requires HTTPS", "auth_origin_requires_https"],
  ["Remote admin database connections require sslmode=verify-full", "invalid_database_tls_settings"],
  ["Use ADMIN_DATABASE_CA with sslmode=verify-full and without sslrootcert", "conflicting_database_ca_settings"],
]);

const knownErrorCodes = new Set([
  "P1000", "P1001", "P1002", "P1010", "P1011", "P2021", "P2022", "P2024",
  "28P01", "3D000", "42501", "42P01", "42703",
  "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "ENOTFOUND", "EAI_AGAIN",
  "CERT_HAS_EXPIRED", "ERR_TLS_CERT_ALTNAME_INVALID",
  "SELF_SIGNED_CERT_IN_CHAIN", "UNABLE_TO_GET_ISSUER_CERT_LOCALLY", "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
]);

function failureReason(error: unknown) {
  const isTypeError = error instanceof TypeError;
  for (let depth = 0; depth < 4 && error && typeof error === "object"; depth++) {
    const failure = error as { message?: unknown; code?: unknown; cause?: unknown };
    if (typeof failure.code === "string" && knownErrorCodes.has(failure.code)) return failure.code;
    if (typeof failure.message === "string") {
      const configuration = configurationErrors.get(failure.message);
      if (configuration) return configuration;
      if (failure.message.includes("localStorage")) return "runtime_local_storage_error";
    }
    error = failure.cause;
  }

  return isTypeError ? "runtime_type_error" : "unexpected_error";
}

export async function POST(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const action = (await params).path.join("/");
  if (!publicActions.has(action) || new URL(request.url).pathname !== `${adminAuthPath}/${action}`) {
    return new Response(null, { status: 404, headers });
  }

  let stage = "configuration";
  try {
    const { auth, origin } = getAdminAuth();
    stage = "origin_check";
    if (request.headers.get("origin") !== origin) {
      return new Response(null, { status: 403, headers });
    }

    if (action === "change-password" && !(await getAdminSession())) {
      return new Response(null, { status: 401, headers });
    }

    stage = "authentication";
    const response = await auth.handler(request);
    if (response.status >= 500) {
      console.error("[admin-auth] Handler returned a server error", { action, status: response.status });
    }
    stage = "response";
    const responseHeaders = new Headers(headers);
    for (const cookie of response.headers.getSetCookie()) responseHeaders.append("Set-Cookie", cookie);
    const retryAfter = response.headers.get("Retry-After");
    if (retryAfter) responseHeaders.set("Retry-After", retryAfter);

    if (!response.ok || action !== "sign-in/username") {
      return new Response(null, { status: response.status, headers: responseHeaders });
    }
    const { twoFactorRedirect } = await response.json();
    return Response.json({ twoFactorRedirect: twoFactorRedirect === true }, { headers: responseHeaders });
  } catch (error) {
    console.error("[admin-auth] Request failed", { action, stage, reason: failureReason(error) });
    return new Response(null, { status: 503, headers });
  }
}
