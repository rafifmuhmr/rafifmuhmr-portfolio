"use client";

import { EyeClosedIcon, EyeIcon } from "@solar-icons/react/linear";
import { useState } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";

export function PasswordField({ id, name, label, autoComplete, minLength, describedBy, onChange }: {
  id: string;
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
  describedBy?: string;
  onChange?: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <InputGroup className="h-9">
        <InputGroupInput id={id} name={name} type={visible ? "text" : "password"}
          autoComplete={autoComplete} autoCapitalize="none" spellCheck={false}
          aria-describedby={describedBy} onChange={onChange ? (event) => onChange(event.target.value) : undefined}
          minLength={minLength} maxLength={128} required />
        <InputGroupAddon align="inline-end">
          <InputGroupButton type="button" variant="ghost" size="icon-sm"
            aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
            aria-controls={id} onClick={() => setVisible(!visible)}
            className="cursor-pointer bg-transparent text-muted-foreground hover:bg-transparent active:bg-transparent active:translate-y-0 dark:hover:bg-transparent">
            {visible ? <EyeClosedIcon className="size-4" aria-hidden /> : <EyeIcon className="size-4" aria-hidden />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
