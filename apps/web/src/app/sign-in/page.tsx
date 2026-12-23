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

// ponytail: public demo passwords, same values as seed/README. Keep in sync if seed changes.
const DEMO_LEARNER = {
  email: "learner@coursex.dev",
  password: "LearnerDemo123!",
};
const DEMO_ADMIN = {
  email: "admin@coursex.dev",
  password: "AdminDemo123!",
};

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  async function signInEmail(nextEmail: string, nextPassword: string) {
    const { error: signInError } = await authClient.signIn.email({
      email: nextEmail,
      password: nextPassword,
    });
    if (signInError) {
      setError("Invalid credentials");
      return;
    }
    const { data: sessionData } = await authClient.getSession();
    const role = sessionData?.user?.role as string | undefined;
    window.location.assign(role === "admin" ? "/admin" : "/my-courses");
  }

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
        window.location.assign("/my-courses");
        return;
      }
      await signInEmail(email, password);
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function tryDemo(account: { email: string; password: string }) {
    setMode("signin");
    setEmail(account.email);
    setPassword(account.password);
    setLoading(true);
    setError(null);
    try {
      await signInEmail(account.email, account.password);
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
            <CardTitle>
              {mode === "signin" ? "Sign in" : "Create a learner account"}
            </CardTitle>
            <CardDescription>
              {mode === "signin"
                ? "Google or email. Your account decides learner or instructor access."
                : "New accounts are learners. Instructors use a seeded demo login."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="gradient"
              className="w-full"
              type="button"
              disabled={loading}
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
                  name="name"
                  autoComplete="name"
                  placeholder="Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-label="Name"
                />
              )}
              <Input
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-label="Email"
              />
              <Input
                name="password"
                type="password"
                autoComplete={
                  mode === "signup" ? "new-password" : "current-password"
                }
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                aria-label="Password"
                minLength={10}
              />
              {error && (
                <p className="text-sm text-destructive" aria-live="polite">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "…" : mode === "signin" ? "Sign in" : "Sign up"}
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

        {mode === "signin" && (
          <div className="mt-6 space-y-2">
            <p className="text-center text-xs text-muted-foreground">
              Portfolio demo
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => void tryDemo(DEMO_LEARNER)}
              >
                Try as learner
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => void tryDemo(DEMO_ADMIN)}
              >
                Try as instructor
              </Button>
            </div>
          </div>
        )}
      </FadeIn>
    </div>
  );
}
