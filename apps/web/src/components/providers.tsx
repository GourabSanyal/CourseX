"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import {
  restoreQueryCache,
  subscribeQueryCachePersistence,
} from "@/lib/query-persist";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 30_000,
          gcTime: 24 * 60 * 60_000,
          refetchOnWindowFocus: false,
        },
      },
    });
    return queryClient;
  });

  useLayoutEffect(() => {
    restoreQueryCache(client);
  }, [client]);

  useEffect(() => subscribeQueryCachePersistence(client), [client]);

  return (
    <QueryClientProvider client={client}>
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem={false}
        disableTransitionOnChange
      >
        {children}
        <Toaster theme="dark" position="top-right" richColors />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
