"use client";

import { EyeIcon, EyeClosedIcon } from "@solar-icons/react/linear";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";

const OTP_PERIOD_SECONDS = 30;

export default function AdminLogin() {
  const router = useRouter();
  const [challenge, setChallenge] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);

  const [passwordVisible, setPasswordVisible] = useState(false);
  const usernameRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const restoreUsernameFocus = useRef(false);

  useEffect(() => {
    if (challenge) codeRef.current?.focus();
    else if (restoreUsernameFocus.current) usernameRef.current?.focus();
  }, [challenge]);

  useEffect(() => {
    if (!challenge) return;

    function updateCountdown() {
      setSecondsRemaining(OTP_PERIOD_SECONDS - Math.floor(Date.now() / 1000) % OTP_PERIOD_SECONDS);
    }

    updateCountdown();
    const timer = window.setInterval(updateCountdown, 250);
    return () => window.clearInterval(timer);
  }, [challenge]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const code = form.get("code");

    if (challenge && (typeof code !== "string" || !/^[0-9]{6}$/.test(code))) {
      setError("Enter all 6 digits to continue.");
      codeRef.current?.focus();
      return;
    }

    const action = challenge ? "two-factor/verify-totp" : "sign-in/username";
    setPending(true);
    setError("");

    try {
      const response = await fetch(`/api/admin-auth/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(challenge
          ? { code }
          : {
              username: form.get("username"),
              password: form.get("password"),
              rememberMe: form.has("rememberMe"),
            }),
      });

      if (response.ok) {
        if (challenge) {
          router.replace("/admin");
          router.refresh();
          return;
        }
        if ((await response.json()).twoFactorRedirect === true) {
          setPasswordVisible(false);
          setChallenge(true);
          return;
        }
      }
      if (response.status === 429) {
        setError("Too many attempts. Try again later.");
      } else if (response.status >= 500) {
        setError("Sign-in is temporarily unavailable. Try again later.");
      } else {
        setError(challenge
          ? "Verification failed. Try a fresh code or start again."
          : "Sign-in failed. Check your username and password.");
      }
    } catch {
      setError("Sign-in is unavailable. Try again later.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid w-full max-w-sm gap-8">
      <div className="mx-auto flex items-center gap-3">
        <Image src="/rafifmuhmr-logo.svg" alt="" width={40} height={40} className="size-10 shrink-0" />
        <span className="text-2xl font-semibold tracking-tight">rafifmuhmr</span>
      </div>
      <Card role="region" aria-labelledby="admin-login-title" className="w-full gap-6 rounded-2xl [--card-spacing:--spacing(6)]">
        <CardHeader className="gap-1.5">
          <h1 id="admin-login-title" className="text-2xl font-semibold tracking-tight">
            {challenge ? "Verify your identity" : "Sign in to Portfolio Admin"}
          </h1>
          <CardDescription className="leading-relaxed">
            {challenge
              ? "Enter the 6-digit code from your authenticator app."
              : "Enter your admin username and password to continue."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form method="post" key={String(challenge)} onSubmit={signIn} noValidate={challenge} aria-busy={pending} className="grid gap-5">
            <fieldset disabled={pending} className="grid min-w-0 gap-5">
              {challenge ? (
                <div className="grid gap-3">
                  <Label htmlFor="admin-code" className="justify-self-center text-sm font-medium">Authenticator code</Label>
                  <InputOTP
                    ref={codeRef}
                    id="admin-code"
                    name="code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    minLength={6}
                    maxLength={6}
                    pattern={REGEXP_ONLY_DIGITS}
                    aria-describedby={error ? "admin-code-error admin-code-timing" : "admin-code-timing"}
                    containerClassName="justify-self-center gap-2 font-mono"
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} className="size-9" />
                      <InputOTPSlot index={1} className="size-9" />
                      <InputOTPSlot index={2} className="size-9" />
                    </InputOTPGroup>
                    <InputOTPSeparator />
                    <InputOTPGroup>
                      <InputOTPSlot index={3} className="size-9" />
                      <InputOTPSlot index={4} className="size-9" />
                      <InputOTPSlot index={5} className="size-9" />
                    </InputOTPGroup>
                  </InputOTP>
                  {error && <p id="admin-code-error" role="alert" className="text-center text-sm text-destructive">{error}</p>}
                  <p id="admin-code-timing" className="text-center text-xs leading-5 text-muted-foreground">
                    {secondsRemaining === null && "Refreshes every 30 seconds."}
                    {secondsRemaining !== null && (
                      <span>
                        Next code in{" "}
                        <strong className="font-bold text-foreground">
                          <span className="font-mono tabular-nums">{secondsRemaining}</span>s
                        </strong>
                      </span>
                    )}
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="admin-username" className="text-sm font-medium">Username</Label>
                    <Input ref={usernameRef} id="admin-username" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={32} className="h-9" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="admin-password" className="text-sm font-medium">Password</Label>
                    <InputGroup className="h-9">
                      <InputGroupInput id="admin-password" name="password" type={passwordVisible ? "text" : "password"} autoComplete="current-password" autoCapitalize="none" spellCheck={false} required minLength={16} maxLength={128} />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          variant="ghost"
                          size="icon-sm"
                          type="button"
                          aria-label={passwordVisible ? "Hide password" : "Show password"}
                          aria-controls="admin-password"
                          onClick={() => setPasswordVisible((visible) => !visible)}
                          className="cursor-pointer bg-transparent text-muted-foreground hover:bg-transparent active:bg-transparent active:translate-y-0 dark:hover:bg-transparent"
                        >
                          {passwordVisible ? <EyeClosedIcon className="size-4" aria-hidden /> : <EyeIcon className="size-4" aria-hidden />}
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                  </div>
                  <div className="flex w-fit items-center gap-2.5">
                    <Checkbox id="admin-remember" name="rememberMe" disabled={pending} className="cursor-pointer" />
                    <Label htmlFor="admin-remember" className="cursor-pointer font-normal text-muted-foreground">
                      Remember me
                    </Label>
                  </div>
                </>
              )}
            </fieldset>

            {!challenge && error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <div className="grid gap-3">
              <Button type="submit" size="lg" className="h-10" disabled={pending}>
                {challenge ? (pending ? "Verifying…" : "Verify code") : (pending ? "Signing in…" : "Sign in")}
              </Button>
              {challenge && (
                <Button type="button" variant="ghost" size="lg" className="h-10" disabled={pending} onClick={() => {
                  restoreUsernameFocus.current = true;
                  setChallenge(false);
                  setSecondsRemaining(null);
                  setError("");
                }}>
                  Back to sign in
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
