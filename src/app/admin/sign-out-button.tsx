"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const router = useRouter();
  const [error, setError] = useState(false);

  async function signOut() {
    setError(false);
    try {
      const response = await fetch("/api/admin-auth/sign-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (response.ok) {
        router.replace("/admin/login");
        router.refresh();
        return;
      }
    } catch {
      // Show the same error for a failed request.
    }
    setError(true);
  }

  return (
    <div>
      <Button type="button" variant="outline" onClick={signOut}>Sign out</Button>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">Sign-out failed. Try again.</p>}
    </div>
  );
}
