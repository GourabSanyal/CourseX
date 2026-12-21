"use client";

import { useRef, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FadeIn } from "@/components/motion/fade-in";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const isSignIn = useRef(true);
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  async function onAdminSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await signIn(
        mode === "signin" ? "admin-signin" : "admin-signup",
        {
          redirect: false,
          email,
          password,
          username: mode === "signup" ? username : undefined,
          callbackUrl: "/admin",
        },
      );
      if (result?.error) {
        setError("Invalid credentials");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-16">
      <FadeIn>
        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>
              Learners use Google. Admins use email and password (same signup
              path as normal users in Phase 2 — demo credentials for now).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="gradient"
              className="w-full"
              onClick={() => void signIn("google", { callbackUrl: "/my-courses" })}
            >
              Continue with Google
            </Button>

            <div className="relative py-2 text-center text-xs text-muted-foreground">
              <span className="bg-card px-2">or admin credentials</span>
            </div>

            <form className="space-y-3" onSubmit={(e) => void onAdminSubmit(e)}>
              {mode === "signup" && (
                <Input
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              )}
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-label="Email"
              />
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                aria-label="Password"
                minLength={10}
              />
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading
                  ? "…"
                  : mode === "signin"
                    ? "Sign In"
                    : "Sign Up"}
              </Button>
            </form>

            <button
              type="button"
              className="w-full text-center text-sm text-muted-foreground hover:text-foreground"
              onClick={() => {
                isSignIn.current = !isSignIn.current;
                setMode((m) => (m === "signin" ? "signup" : "signin"));
                setError(null);
              }}
            >
              {mode === "signin"
                ? "Register as an Admin here"
                : "Sign In here"}
            </button>
          </CardContent>
        </Card>
      </FadeIn>
    </div>
  );
}
