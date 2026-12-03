import { getAdminAuth } from "@/app/admin/auth";
import { adminAuthPath } from "@/lib/admin/config";

export const runtime = "nodejs";

const publicActions = new Set(["sign-in/username", "two-factor/verify-totp", "sign-out"]);
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function POST(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const action = (await params).path.join("/");
  if (!publicActions.has(action) || new URL(request.url).pathname !== `${adminAuthPath}/${action}`) {
    return new Response(null, { status: 404, headers });
  }

  try {
    const { auth, origin } = getAdminAuth();
    if (request.headers.get("origin") !== origin) {
      return new Response(null, { status: 403, headers });
    }

    const response = await auth.handler(request);
    const responseHeaders = new Headers(headers);
    for (const cookie of response.headers.getSetCookie()) responseHeaders.append("Set-Cookie", cookie);
    const retryAfter = response.headers.get("Retry-After");
    if (retryAfter) responseHeaders.set("Retry-After", retryAfter);

    if (!response.ok || action !== "sign-in/username") {
      return new Response(null, { status: response.status, headers: responseHeaders });
    }
    const { twoFactorRedirect } = await response.json();
    return Response.json({ twoFactorRedirect: twoFactorRedirect === true }, { headers: responseHeaders });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
