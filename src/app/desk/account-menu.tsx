"use client";

import Link from "next/link";
import { ChevronsUpDown, KeyRound, LogOut, Monitor, Moon, Sun, UserRound } from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";

export type AccountSummary = { name: string; email: string; photo: string | null };

function AccountDetails({ account }: { account: AccountSummary }) {
  return (
    <>
      <Avatar className="rounded-lg">
        <AvatarImage src={account.photo || "/images/rafifmuhmr-pp.png"} alt="" />
        <AvatarFallback className="rounded-lg">{account.name.slice(0, 1).toUpperCase()}</AvatarFallback>
      </Avatar>
      <span className="grid min-w-0 flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">{account.name}</span>
        <span className="truncate text-xs text-muted-foreground">{account.email}</span>
      </span>
    </>
  );
}

export function AccountMenu({ account }: { account: AccountSummary }) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { isMobile, setOpenMobile } = useSidebar();
  const [error, setError] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setError(false);
    setSigningOut(true);
    try {
      const response = await fetch("/api/admin-auth/sign-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (response.ok) {
        router.replace("/desk/login");
        router.refresh();
        return;
      }
    } catch {
      // The same message covers network and server failures.
    }
    setError(true);
    setSigningOut(false);
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />} aria-label="Account menu">
            <AccountDetails account={account} />
            <ChevronsUpDown className="ml-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent side={isMobile ? "bottom" : "right"} align="end" className="min-w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex items-center gap-2 p-2">
                <AccountDetails account={account} />
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/desk/account/username" />} onClick={() => isMobile && setOpenMobile(false)}>
              <UserRound /> Change username
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/desk/account/password" />} onClick={() => isMobile && setOpenMobile(false)}>
              <KeyRound /> Change password
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger><Sun /> Appearance</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-32">
                <DropdownMenuRadioGroup value={theme ?? "system"} onValueChange={setTheme}>
                  <DropdownMenuRadioItem value="light"><Sun /> Light</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="dark"><Moon /> Dark</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="system"><Monitor /> System</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={signOut} disabled={signingOut}>
              <LogOut /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {error && <p role="alert" className="px-2 text-xs text-destructive">Sign-out failed. Try again.</p>}
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
