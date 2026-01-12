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
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false, // Optional: customize per preference
      },
    },
  }));

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </Provider>
  );
}
