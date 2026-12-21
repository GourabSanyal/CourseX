import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-32 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Unauthorized</h1>
      <p className="mt-3 text-muted-foreground">
        You are unauthorized to access this page, please login to continue.
      </p>
      <Button className="mt-8" asChild>
        <Link href="/sign-in">Sign in</Link>
      </Button>
    </div>
  );
}
