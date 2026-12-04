import { createReadStream, createWriteStream } from "node:fs";
import { createInterface } from "node:readline/promises";
import { adminAuthPath, createAdminAuth } from "../src/lib/admin/config";

class SetupError extends Error {
  constructor(message: string, readonly authCode?: string) {
    super(message);
  }
}

let setupStage = "reading the web password";

async function setupAdmin() {
  let password = "";
  process.stdin.setEncoding("utf8");
  for await (const chunk of process.stdin) password += chunk;
  password = password.replace(/\r?\n$/, "");
  setupStage = "validating admin configuration";
  const ownerUsername = process.env.ADMIN_USERNAME;
  if (!ownerUsername || !/^[a-z0-9_.]{3,32}$/.test(ownerUsername)) {
    throw new SetupError("Set ADMIN_USERNAME locally for setup. Use 3–32 lowercase letters, numbers, periods, or underscores.");
  }
  const { auth, prisma, origin } = createAdminAuth(true);
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();

  try {
    if (!email || password.length < 16 || password.length > 128) {
      throw new SetupError("Set ADMIN_BOOTSTRAP_EMAIL locally and pass a unique 16–128 character password via stdin.");
    }

    setupStage = "reading owner accounts from PostgreSQL";
    const users = await prisma.user.findMany({ take: 2 });
    const existing = users[0];
    if (users.length > 1 || (existing && (existing.username !== ownerUsername || existing.email !== email))) {
      throw new SetupError("An unexpected account exists in the admin database.");
    }
    if (existing?.twoFactorEnabled) throw new SetupError("The owner already has two-factor authentication enabled.");

    setupStage = "opening the interactive terminal";
    const tty = createInterface({
      input: createReadStream("/dev/tty"),
      output: createWriteStream("/dev/tty"),
    });
    let userId: string | undefined;
    const cookies = new Map<string, string>();

    async function post(path: string, body: object) {
      setupStage = `calling Better Auth ${path}`;
      const response = await auth.handler(new Request(`${origin}${adminAuthPath}${path}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: origin,
          Cookie: [...cookies.values()].join("; "),
        },
        body: JSON.stringify(body),
      }));

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        const code = typeof payload?.code === "string" && /^[A-Z0-9_]{2,64}$/.test(payload.code)
          ? payload.code
          : undefined;
        throw new SetupError(
          `Owner setup failed at ${path} (HTTP ${response.status}${code ? `, ${code}` : ""}).`,
          code,
        );
      }
      for (const value of response.headers.getSetCookie()) {
        const cookie = value.split(";", 1)[0];
        cookies.set(cookie.slice(0, cookie.indexOf("=")), cookie);
      }
      return response.json();
    }

    try {
      const result = existing
        ? await post("/sign-in/username", { username: ownerUsername, password })
        : await post("/sign-up/email", { username: ownerUsername, name: ownerUsername, email, password });
      userId = result.user.id;

      const { totpURI } = await post("/two-factor/enable", { password });
      console.log("Add this account to your authenticator app privately:");
      console.log(totpURI);

      for (let attempt = 1; attempt <= 5; attempt++) {
        setupStage = "reading the authenticator code";
        const code = (await tty.question("Current six-digit code: ")).trim();
        if (!/^\d{6}$/.test(code)) {
          console.error("Enter exactly six digits.");
          continue;
        }

        try {
          await post("/two-factor/verify-totp", { code });
          console.log("Owner enrolled. Sign in at /desk/login with your password and authenticator.");
          return;
        } catch (error) {
          if (!(error instanceof SetupError) || error.authCode !== "INVALID_CODE") throw error;
          console.error("Code rejected. Use the latest code for the key shown above.");
        }
      }
      throw new SetupError("No valid authenticator code was entered after five attempts.");
    } finally {
      tty.close();
      if (userId) await prisma.session.deleteMany({ where: { userId } });
    }
  } finally {
    await prisma.$disconnect();
  }
}

setupAdmin().catch((error: unknown) => {
  // Use our own setup messages. Database errors may include connection details.
  const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
  const safeCode = typeof code === "string" && /^[A-Z0-9_]{2,40}$/.test(code) ? ` (${code})` : "";
  const message = error instanceof SetupError
    ? error.message
    : `Setup failed while ${setupStage}${safeCode}.`;
  console.error(message);
  process.exitCode = 1;
});
