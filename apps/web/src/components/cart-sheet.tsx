"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useUiStore, api, queryKeys } from "@coursex/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { useCourses, useToggleCart } from "@/hooks/use-courses";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useEffect, useState } from "react";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (r: unknown) => void) => void;
    };
  }
}

export function CartSheet() {
  const open = useUiStore((s) => s.cartOpen);
  const setCartOpen = useUiStore((s) => s.setCartOpen);
  // Only fetch cart when the sheet is open — avoids slowing every page after OAuth
  const { data, isLoading } = useCourses({ enabled: open });
  const toggle = useToggleCart();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [paying, setPaying] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);

  useEffect(() => {
    if (open && typeof window.Razorpay === "function") {
      setScriptReady(true);
    }
  }, [open]);

  const cartItems = data?.inCart ?? [];
  const total = cartItems.reduce((s, c) => s + (c.price ?? 0), 0);

  async function checkout() {
    setPaying(true);
    try {
      if (!scriptReady || typeof window.Razorpay !== "function") {
        toast.error("Payment script still loading — try again");
        return;
      }

      const order = await api.createOrder();
      const keyId = order.keyId;
      if (!order.orderID || !keyId) {
        toast.error(order.message ?? "Failed to create order");
        return;
      }

      const rzp = new window.Razorpay({
        key: keyId,
        amount: order.amount,
        currency: order.currency ?? "INR",
        name: "CourseX",
        description: "Demo checkout — no real money",
        order_id: order.orderID,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verified = await api.verifyPayment({
            orderId: order.orderID!,
            ...response,
          });
          if (!verified.success) {
            toast.error(verified.message);
            return;
          }
          toast.success("Payment complete");
          void queryClient.invalidateQueries({ queryKey: queryKeys.courses.all });
          void queryClient.invalidateQueries({ queryKey: queryKeys.purchases.all });
          setCartOpen(false);
          router.push(`/checkout/success/${order.orderID}`);
        },
        theme: { color: "#8b5cf6" },
      });
      rzp.on("payment.failed", () => toast.error("Payment failed"));
      rzp.open();
    } catch {
      toast.error("Checkout failed");
    } finally {
      setPaying(false);
    }
  }

  return (
    <>
      {/* Load Checkout.js only when cart opens — avoids global whitelist errors */}
      {open && (
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
          onLoad={() => setScriptReady(true)}
          onError={() => toast.error("Could not load payment script")}
        />
      )}
      <Sheet open={open} onOpenChange={setCartOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Your cart</SheetTitle>
            <Badge variant="demo">Demo mode — test cards only</Badge>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
            {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
            {!isLoading && cartItems.length === 0 && (
              <p className="text-sm text-muted-foreground">Cart is empty.</p>
            )}
            {cartItems.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
              >
                <div>
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="font-mono text-xs text-muted-foreground">₹{item.price}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => toggle.mutate(item._id)}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-3 border-t border-border pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total</span>
              <span className="font-mono font-medium">₹{total}</span>
            </div>
            <Button
              variant="gradient"
              className="w-full"
              disabled={cartItems.length === 0 || paying || !scriptReady}
              onClick={() => void checkout()}
            >
              {paying
                ? "Processing…"
                : !scriptReady
                  ? "Loading payment…"
                  : "Checkout"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
