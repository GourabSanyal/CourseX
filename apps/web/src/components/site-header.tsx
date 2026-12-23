"use client";

import Link from "next/link";
import { Menu, ShoppingCart, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useQueryClient } from "@tanstack/react-query";
import { useUiStore } from "@coursex/contracts";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { CartSheet } from "@/components/cart-sheet";
import { authClient } from "@/lib/auth-client";
import { clearSessionHint, sessionHintFromUser, writeSessionHint } from "@/lib/session-hint";
import { clearPersistedQueryCache } from "@/lib/query-persist";

export function SiteHeader() {
  const { data: session, isPending } = authClient.useSession();
  const { resolvedTheme, setTheme } = useTheme();
  const queryClient = useQueryClient();
  const setCartOpen = useUiStore((s) => s.setCartOpen);
  const setSignInOpen = useUiStore((s) => s.setSignInOpen);
  const [mobileOpen, setMobileOpen] = useState(false);
  const role = session?.user?.role as string | undefined;
  const isLearner = role === "learner" || role === "user";

  useEffect(() => {
    if (isPending) return;
    const user = session?.user as { id?: string } | undefined;
    writeSessionHint(sessionHintFromUser(user));
    document.documentElement.dataset.auth = user?.id ? "in" : "out";
  }, [isPending, session]);

  const links = session
    ? role === "admin"
      ? [
          { href: "/admin", label: "Dashboard" },
          { href: "/admin/courses/new", label: "New course" },
        ]
      : isLearner
        ? [
            { href: "/courses", label: "Catalog" },
            { href: "/my-courses", label: "My courses" },
          ]
        : [{ href: "/courses", label: "Catalog" }]
    : [{ href: "/courses", label: "Catalog" }];

  async function signOut() {
    clearSessionHint();
    clearPersistedQueryCache();
    queryClient.clear();
    document.documentElement.dataset.auth = "out";
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          window.location.href = "/";
        },
      },
    });
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            Course<span className="brand-gradient-text">X</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-sm text-muted-foreground transition-opacity hover:text-foreground"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={() =>
                setTheme(resolvedTheme === "light" ? "dark" : "light")
              }
            >
              <Sun className="hidden dark:block" />
              <Moon className="dark:hidden" />
            </Button>

            {isLearner && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open cart"
                onClick={() => setCartOpen(true)}
              >
                <ShoppingCart />
              </Button>
            )}

            {isPending ? (
              <>
                <span
                  className="auth-pending inline-flex h-8 w-[4.75rem] animate-pulse rounded-md bg-muted"
                  aria-hidden
                />
                <Button
                  size="sm"
                  className="auth-signin"
                  onClick={() => setSignInOpen(true)}
                  asChild
                >
                  <Link href="/sign-in">Sign in</Link>
                </Button>
              </>
            ) : session ? (
              <Button
                variant="outline"
                size="sm"
                className="auth-signout"
                onClick={() => void signOut()}
              >
                Sign out
              </Button>
            ) : (
              <Button
                size="sm"
                className="auth-signin"
                onClick={() => setSignInOpen(true)}
                asChild
              >
                <Link href="/sign-in">Sign in</Link>
              </Button>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Menu"
              onClick={() => setMobileOpen((v) => !v)}
            >
              <Menu />
            </Button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-border px-4 py-3 md:hidden">
            <div className="flex flex-col gap-2">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="rounded-md px-2 py-2 text-sm hover:bg-muted"
                  onClick={() => setMobileOpen(false)}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>
      <CartSheet />
    </>
  );
}
