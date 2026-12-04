"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getAdminAuth, getAdminSession } from "../auth";

export type UsernameResult = { error: string } | { username: string } | null;

export async function changeUsername(_previous: UsernameResult, data: FormData): Promise<UsernameResult> {
  const session = await getAdminSession();
  if (!session) return { error: "Sign in again to update your username." };

  const username = String(data.get("username") ?? "").trim().toLowerCase();
  const password = data.get("password");
  if (!/^[a-z0-9_.]{3,32}$/.test(username)) {
    return { error: "Use 3–32 characters: lowercase letters, numbers, periods, or underscores." };
  }
  if (typeof password !== "string" || !password || password.length > 128) {
    return { error: "Enter your current password." };
  }

  const { auth, prisma, origin } = getAdminAuth();
  const requestHeaders = await headers();
  if (requestHeaders.get("origin") !== origin) return { error: "Open account settings from the configured dashboard address." };

  try {
    await auth.api.verifyPassword({ headers: requestHeaders, body: { password } });
  } catch {
    return { error: "Could not verify your current password. Check it or sign in again." };
  }

  try {
    const updated = await prisma.user.updateMany({
      where: { id: session.user.id, username: session.user.username, twoFactorEnabled: true },
      data: { username, displayUsername: username },
    });
    if (updated.count !== 1) return { error: "Your account changed. Reload and try again." };
  } catch {
    return { error: "Could not change your username." };
  }

  revalidatePath("/desk/account");
  return { username };
}
