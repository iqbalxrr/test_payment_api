"use client";

import { Provider } from "react-redux";
import { store } from "../lib/store";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export default function Providers({ children }) {
  // Create a client ensuring it's stable across rerenders
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        // Default options for queries
        refetchInterval: 60 * 1000,
        refetchIntervalInBackground: true,
        staleTime: 30 * 1000,
        refetchOnWindowFocus: true, // Optional: customize per preference
      },
    }
  }));

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </Provider>
  );
}
