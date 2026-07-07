"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { Moon, Sun, Sparkles, Menu, X } from "lucide-react";
import { SUBSCRIPTIONS_ENABLED } from "@/lib/constants";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard", requiresAuth: true },
  { href: "/quick", label: "Quick Challenges", requiresAuth: true },
  { href: "/history", label: "History", requiresAuth: true },
  { href: "/favorites", label: "Favorites", requiresAuth: true },
  ...(SUBSCRIPTIONS_ENABLED ? [{ href: "/pricing", label: "Pricing", requiresAuth: false }] : []),
];

export function SiteHeader() {
  const { data: session, status } = useSession();
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleLinks = NAV_LINKS.filter((link) => !link.requiresAuth || session);

  return (
    <header className="border-b sticky top-0 bg-background/80 backdrop-blur z-40">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-destructive shadow-glow">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </span>
          Challenge Generator
        </Link>

        <nav className="hidden md:flex items-center gap-1 text-sm">
          {visibleLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-glow font-medium"
                    : "text-muted-foreground hover:text-primary hover:bg-accent"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            <Sun className="h-4 w-4 dark:hidden" />
            <Moon className="h-4 w-4 hidden dark:block" />
          </Button>

          <div className="hidden md:block">
            {status === "authenticated" ? (
              <Button variant="outline" size="sm" onClick={() => signOut()}>
                Sign Out
              </Button>
            ) : (
              <GoogleSignInButton size="sm">Sign In</GoogleSignInButton>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t bg-background">
          <div className="container flex flex-col py-3 gap-1 text-sm">
            {visibleLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-lg px-3 py-2.5 ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-glow font-medium"
                      : "hover:bg-accent"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-2 mt-1 border-t">
              {status === "authenticated" ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                  }}
                >
                  Sign Out
                </Button>
              ) : (
                <GoogleSignInButton size="sm" className="w-full" onClick={() => setMobileOpen(false)}>
                  Sign In
                </GoogleSignInButton>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
