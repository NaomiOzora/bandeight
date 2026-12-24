"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Render auth pages cleanly without app sidebar or bottom navigation chrome
  const isStandaloneAuthRoute =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/auth");

  if (isStandaloneAuthRoute) {
    return <>{children}</>;
  }

  const isRouteActive = (href: string) => {
    if (
      href === "/belajar" &&
      (pathname === "/" ||
        pathname === "/learn" ||
        pathname.startsWith("/learn/"))
    ) {
      return true;
    }
    if (
      href === "/progres" &&
      (pathname === "/progress" || pathname.startsWith("/progress/"))
    ) {
      return true;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-dvh bg-canvas text-ink-primary md:flex">
      {/* Desktop Slim Sidebar (240px, collapsible for Focus Mode) */}
      <aside
        aria-label="Navigasi utama desktop"
        className={cn(
          "hidden md:sticky md:top-0 md:flex md:h-dvh md:shrink-0 md:flex-col md:border-r md:border-border-subtle md:bg-surface md:transition-all md:duration-150 md:ease-out",
          sidebarCollapsed ? "md:w-[72px]" : "md:w-[240px]"
        )}
      >
        {/* Brand Header */}
        <div
          className={cn(
            "flex h-16 items-center border-b border-border-subtle",
            sidebarCollapsed ? "justify-center px-2" : "justify-between px-5"
          )}
        >
          <Link
            href="/belajar"
            className="flex min-h-[44px] items-center gap-2.5 text-ink-primary transition-colors duration-150 ease-out hover:text-accent-primary"
            aria-label="BandEight Beranda"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent-primary font-serif text-[15px] font-medium tracking-tight text-canvas">
              B8
            </span>
            {!sidebarCollapsed && (
              <div className="flex flex-col leading-none">
                <span className="font-serif text-[19px] font-medium tracking-tight text-ink-primary">
                  BandEight
                </span>
                <span className="mt-0.5 font-mono text-[11px] tabular-nums text-ink-secondary">
                  Target 8.0
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="flex-1 space-y-1 p-3" aria-label="Menu aplikasi">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={sidebarCollapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[44px] items-center rounded-lg text-[14px] transition-colors duration-150 ease-out",
                  sidebarCollapsed ? "justify-center px-0" : "gap-3 px-3",
                  active
                    ? "bg-accent-soft font-medium text-accent-primary"
                    : "text-ink-secondary hover:bg-subtle hover:text-ink-primary"
                )}
              >
                <Icon className="h-[19px] w-[19px] shrink-0" strokeWidth={1.75} />
                {!sidebarCollapsed && (
                  <span className="truncate">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Sidebar Footer: Theme Toggle + Focus Mode Collapse */}
        <div className="space-y-2 border-t border-border-subtle p-3">
          {sidebarCollapsed ? (
            <div className="flex justify-center">
              <ThemeToggle variant="icon" />
            </div>
          ) : (
            <ThemeToggle variant="labeled" />
          )}

          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            aria-label={
              sidebarCollapsed
                ? "Lebarkan sidebar navigasi"
                : "Ciutkan sidebar untuk mode fokus"
            }
            title={sidebarCollapsed ? "Lebarkan sidebar" : "Mode Fokus"}
            className={cn(
              "flex min-h-[44px] w-full items-center rounded-lg border border-border-subtle bg-surface text-[13px] text-ink-secondary transition-colors duration-150 ease-out hover:bg-subtle hover:text-ink-primary cursor-pointer",
              sidebarCollapsed ? "justify-center px-0" : "gap-2.5 px-3"
            )}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>Ciutkan Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Editorial Header */}
        <header className="flex h-14 items-center justify-between border-b border-border-subtle bg-canvas px-4 md:hidden">
          <Link
            href="/belajar"
            className="flex min-h-[44px] items-center gap-2 text-ink-primary"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-accent-primary font-serif text-[13px] font-medium text-canvas">
              B8
            </span>
            <span className="font-serif text-[19px] font-medium tracking-tight">
              BandEight
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="rounded-md border border-border-subtle bg-subtle px-2 py-1 font-mono text-[12px] tabular-nums text-ink-secondary">
              Band 8.0
            </span>
            <ThemeToggle variant="icon" />
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 pb-[calc(76px+env(safe-area-inset-bottom,0px))] md:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (60px + env(safe-area-inset-bottom)) */}
      <nav
        aria-label="Navigasi utama mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-surface bottom-nav-safe md:hidden"
      >
        <div className="grid h-[60px] grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-1 text-[12px] transition-colors duration-150 ease-out",
                  active
                    ? "font-medium text-accent-primary"
                    : "text-ink-secondary hover:text-ink-primary"
                )}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 h-[2px] w-8 -translate-x-1/2 bg-accent-primary"
                  />
                )}
                <Icon className="h-5 w-5" strokeWidth={1.75} />
                <span className="leading-none">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

