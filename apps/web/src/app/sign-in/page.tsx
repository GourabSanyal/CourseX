"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FadeIn } from "@/components/motion/fade-in";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (mode === "signup") {
        const { error: signUpError } = await authClient.signUp.email({
          email,
          password,
          name: name.trim() || email.split("@")[0] || "Learner",
          callbackURL: "/my-courses",
        });
        if (signUpError) {
          setError(signUpError.message ?? "Could not create account");
          return;
        }
        // Hard navigate so the session cookie is picked up without a slow RSC refresh
        window.location.assign("/my-courses");
        return;
      }

      const { error: signInError } = await authClient.signIn.email({
        email,
        password,
      });
      if (signInError) {
        setError("Invalid credentials");
        return;
      }
      const { data: sessionData } = await authClient.getSession();
      const role = sessionData?.user?.role as string | undefined;
      window.location.assign(role === "admin" ? "/admin" : "/my-courses");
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
            <CardTitle>{mode === "signin" ? "Sign in" : "Create account"}</CardTitle>
            <CardDescription>
              Everyone signs up as a learner. Demo admin is seeded for portfolio
              use — no public admin registration.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="gradient"
              className="w-full"
              type="button"
              onClick={() =>
                void authClient.signIn.social({
                  provider: "google",
                  callbackURL: `${window.location.origin}/my-courses`,
                })
              }
            >
              Continue with Google
            </Button>

            <div className="relative py-2 text-center text-xs text-muted-foreground">
              <span className="bg-card px-2">or email</span>
            </div>

            <form className="space-y-3" onSubmit={(e) => void onSubmit(e)}>
              {mode === "signup" && (
                <Input
                  placeholder="Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-label="Name"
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
                {loading ? "…" : mode === "signin" ? "Sign In" : "Sign Up"}
              </Button>
            </form>

            <button
              type="button"
              className="w-full text-center text-sm text-muted-foreground hover:text-foreground"
              onClick={() => {
                setMode((m) => (m === "signin" ? "signup" : "signin"));
                setError(null);
              }}
            >
              {mode === "signin"
                ? "Need an account? Sign up as a learner"
                : "Already have an account? Sign in"}
            </button>
          </CardContent>
        </Card>
      </FadeIn>
    </div>
  );
}
