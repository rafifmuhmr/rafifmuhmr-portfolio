"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminNotice } from "../../admin-notice";
import { PasswordField } from "../password-field";
import { changeUsername, type UsernameResult } from "../actions";

export default function UsernameForm({ username }: { username: string }) {
  const [usernameResult, submitUsername, usernamePending] = useActionState<UsernameResult, FormData>(changeUsername, null);

  return (
    <Card>
      {usernameResult && !usernamePending && <AdminNotice
        error={"error" in usernameResult ? usernameResult.error : undefined}
        successTitle="Username changed."
        errorTitle="Could not change username."
      />}
      <CardHeader>
        <CardTitle>Change username</CardTitle>
        <CardDescription>Use this username the next time you sign in.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={submitUsername} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="account-username">Username</Label>
            <Input key={username} id="account-username" name="username" defaultValue={username}
              autoComplete="username" autoCapitalize="none" minLength={3} maxLength={32} required />
          </div>
          <PasswordField id="username-password" name="password" label="Current password" autoComplete="current-password" />
          <Button type="submit" disabled={usernamePending} className="justify-self-start">Save username</Button>
        </form>
      </CardContent>
    </Card>
  );
}
