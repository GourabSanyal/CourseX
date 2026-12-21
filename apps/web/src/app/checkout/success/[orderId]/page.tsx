import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function CheckoutSuccessPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <Badge variant="demo" className="mb-4">
        Demo mode — no real money charged
      </Badge>
      <h1 className="text-3xl font-semibold tracking-tight">Payment complete</h1>
      <p className="mt-3 text-muted-foreground">
        Your courses are in your library. Order{" "}
        <span className="font-mono text-foreground">{orderId}</span>
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Button variant="gradient" asChild>
          <Link href="/my-courses">View my courses</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/courses">Keep browsing</Link>
        </Button>
      </div>
    </div>
  );
}
