"use client";

import type { ReactNode } from "react";
import { ThemeProvider, useTheme } from "next-themes";
import { Toaster } from "sonner";

function ThemedToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      expand={false}
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      toastOptions={{
        classNames: {
          toast:
            "font-sans! rounded-xl! border-border! shadow-lg! text-sm! items-start!",
          title: "font-heading! font-semibold!",
          description: "text-muted-foreground!",
        },
      }}
    />
  );
}

/**
 * App-wide client providers: theme (light/dark) + sonner toasts.
 * next-themes injects a blocking script before paint so the saved `dark`
 * class is applied without a flash; the toggle handles its own brief
 * color-transition class for smooth switching.
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      enableColorScheme
    >
      {children}
      <ThemedToaster />
    </ThemeProvider>
  );
}
