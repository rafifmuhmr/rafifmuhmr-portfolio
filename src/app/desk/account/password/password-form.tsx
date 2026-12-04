"use client";

import { Check, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isValidNewPassword, newPasswordRules } from "@/lib/admin/password-policy";
import { AdminNotice } from "../../admin-notice";
import { PasswordField } from "../password-field";

export default function PasswordForm() {
  const [newPasswordValue, setNewPasswordValue] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const passwordsMatch = confirmation.length > 0 && newPasswordValue === confirmation;
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordResult, setPasswordResult] = useState<{ id: number; error?: string }>();
  function notify(error?: string) {
    setPasswordResult((previous) => ({ id: (previous?.id ?? 0) + 1, error }));
  }

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (changingPassword) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const newPassword = data.get("newPassword");
    if (!isValidNewPassword(newPassword)) {
      notify("Use a password that meets all four requirements.");
      return;
    }
    if (newPassword !== data.get("confirmPassword")) {
      notify("The new passwords do not match.");
      return;
    }
    setChangingPassword(true);
    try {
      const response = await fetch("/api/admin-auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword, currentPassword: data.get("currentPassword"), revokeOtherSessions: true }),
      });
      if (!response.ok) {
        notify(response.status === 429 ? "Too many attempts. Try again later." : "Check your current password or sign in again.");
        return;
      }
      form.reset();
      setNewPasswordValue("");
      setConfirmation("");
      notify();
    } catch {
      notify("Could not reach the server. Try again.");
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <Card>
      {passwordResult && !changingPassword && <AdminNotice
        key={passwordResult.id}
        error={passwordResult.error}
        successTitle="Password changed."
        errorTitle="Could not change password."
      />}
      <CardHeader>
        <CardTitle>Change password</CardTitle>
        <CardDescription>Changing your password signs out other sessions.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submitPassword} className="grid gap-4">
          <PasswordField id="current-password" name="currentPassword" label="Current password" autoComplete="current-password" />
          <PasswordField id="new-password" name="newPassword" label="New password" autoComplete="new-password" minLength={16}
            describedBy="password-checklist" onChange={setNewPasswordValue} />
          <ul id="password-checklist" className="-mt-2 grid gap-1.5 text-xs">
            {newPasswordRules.map(({ label, test }) => (
              <PasswordCheck key={label} label={label} met={test(newPasswordValue)} />
            ))}
          </ul>
          <PasswordField id="confirm-password" name="confirmPassword" label="Confirm new password" autoComplete="new-password" minLength={16}
            describedBy="password-match" onChange={setConfirmation} />
          <ul id="password-match" className="-mt-2 text-xs">
            <PasswordCheck label="New passwords match" met={passwordsMatch} />
          </ul>
          <Button type="submit" disabled={changingPassword} className="justify-self-start">Save password</Button>
        </form>
      </CardContent>
    </Card>
  );
}

function PasswordCheck({ label, met }: { label: string; met: boolean }) {
  const Icon = met ? Check : X;
  return (
    <li className={`flex items-center gap-2 ${met ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}`}>
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      <span className="sr-only">{met ? "Met. " : "Pending. "}</span>
      {label}
    </li>
  );
}
