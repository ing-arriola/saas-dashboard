"use client";

import {
  LayoutDashboard,
  Menu,
  ScrollText,
  Settings,
  Ticket,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { signOutAction, switchWorkspace } from "@/actions/auth";
import { resetDemoAction } from "@/actions/settings";
import { CommandPalette, useCommandPalette } from "@/components/command-palette";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { initials } from "@/lib/format";
import type { Role } from "@/lib/rbac";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/tickets", label: "Tickets", icon: Ticket },
  { href: "/activity", label: "Activity", icon: ScrollText },
  { href: "/settings", label: "Settings", icon: Settings },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1 px-3">
      {nav.map((item) => {
        const Icon = item.icon;
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              active && "bg-muted font-medium text-foreground",
            )}
          >
            <Icon className={cn("size-4", active && "text-brand")} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({
  children,
  user,
  workspace,
  role,
  memberships,
  customers,
}: {
  children: React.ReactNode;
  user: { name: string; email: string; image: string | null; isDemo: boolean };
  workspace: { id: string; name: string; isDemo: boolean; plan: string };
  role: Role;
  memberships: { workspaceId: string; name: string; role: Role }[];
  customers: { id: string; company: string }[];
}) {
  const palette = useCommandPalette();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border md:flex">
        <div className="flex h-14 items-center gap-2 px-5">
          <Wordmark />
        </div>
        <NavLinks />
        <div className="mt-auto border-t border-border p-3">
          <WorkspaceSwitcher memberships={memberships} currentId={workspace.id} />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/80 px-3 backdrop-blur md:px-6">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />}
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <div className="flex h-14 items-center px-5">
                <Wordmark />
              </div>
              <NavLinks onNavigate={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>
          <div className="md:hidden">
            <Wordmark />
          </div>
          <button
            type="button"
            data-testid="command-trigger"
            onClick={() => palette.setOpen(true)}
            className="ml-auto hidden h-8 w-72 items-center justify-between rounded-lg border border-border bg-muted/40 px-3 text-sm text-muted-foreground md:flex"
          >
            Search
            <kbd className="rounded border border-border bg-background px-1.5 text-[10px] font-medium">⌘K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-1 md:ml-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Search"
              onClick={() => palette.setOpen(true)}
            >
              <span className="text-xs font-medium">⌘K</span>
            </Button>
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger className="rounded-full outline-none" aria-label="Account menu">
                <Avatar>
                  {user.image ? <AvatarImage src={user.image} alt="" /> : null}
                  <AvatarFallback>{initials(user.name)}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <span className="block text-sm">{user.name}</span>
                  <span className="block text-xs font-normal text-muted-foreground">{user.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/settings" />}>Settings</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  render={
                    <form action={signOutAction}>
                      <button type="submit" className="w-full text-left">
                        Sign out
                      </button>
                    </form>
                  }
                />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        {workspace.isDemo ? (
          <div className="flex flex-col gap-2 border-b border-brand/20 bg-brand/5 px-4 py-2 text-sm sm:flex-row sm:items-center sm:justify-between md:px-6">
            <p>
              Viewing the <span className="font-medium">Helio</span> demo as {role}. Deletes, billing, and member
              changes are locked. The seed restores on the next demo sign-in.
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={resetting}
              onClick={async () => {
                setResetting(true);
                const result = await resetDemoAction();
                setResetMessage(result.ok ? (result.message ?? "Restored") : result.error);
                setResetting(false);
              }}
            >
              {resetting ? "Restoring…" : "Reset demo data"}
            </Button>
          </div>
        ) : null}
        {resetMessage ? <p className="px-4 pt-3 text-xs text-muted-foreground md:px-8">{resetMessage}</p> : null}
        <main className="flex-1 px-4 py-6 md:px-8">{children}</main>
      </div>
      <CommandPalette open={palette.open} onOpenChange={palette.setOpen} customers={customers} />
    </div>
  );
}

function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2 text-sm font-semibold tracking-tight">
      <span className="size-2.5 rounded-full bg-brand" />
      Northstar
    </Link>
  );
}

function WorkspaceSwitcher({
  memberships,
  currentId,
}: {
  memberships: { workspaceId: string; name: string; role: Role }[];
  currentId: string;
}) {
  const current = memberships.find((item) => item.workspaceId === currentId);
  if (memberships.length < 2) {
    return (
      <div className="px-2 py-1" data-testid="workspace-name">
        <p className="truncate text-sm font-medium">{current?.name}</p>
        <p className="text-xs text-muted-foreground capitalize">{current?.role}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1" data-testid="workspace-name">
      {memberships.map((item) => (
        <form key={item.workspaceId} action={switchWorkspace}>
          <input type="hidden" name="workspaceId" value={item.workspaceId} />
          <button
            type="submit"
            className={cn(
              "flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm hover:bg-muted",
              item.workspaceId === currentId && "bg-muted font-medium",
            )}
          >
            <span className="truncate">{item.name}</span>
            <span className="text-xs text-muted-foreground capitalize">{item.role}</span>
          </button>
        </form>
      ))}
    </div>
  );
}
