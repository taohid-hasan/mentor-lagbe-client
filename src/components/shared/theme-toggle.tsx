"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

import { cn } from "@/lib/utils";

const subscribeNoop = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

/**
 * Light/dark switch used by the site navbar and the dashboard topbar.
 *
 * `useSyncExternalStore` gives us a hydration-safe "mounted" flag without
 * calling setState in an effect (avoids a flash of the wrong icon and lint
 * errors). The `theme-transition` class briefly enables color transitions
 * while next-themes swaps the `dark` class on <html>.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribeNoop,
    getClientMounted,
    getServerMounted
  );
  const isDark = mounted && resolvedTheme === "dark";

  function toggleTheme() {
    if (!mounted) return;

    const root = document.documentElement;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!reduceMotion) {
      root.classList.add("theme-transition");
      window.setTimeout(() => root.classList.remove("theme-transition"), 320);
    }

    setTheme(isDark ? "light" : "dark");
  }

  const label = mounted
    ? isDark
      ? "Switch to light mode"
      : "Switch to dark mode"
    : "Toggle color theme";

  return (
    <button
      type="button"
      data-slot="theme-toggle"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border/70 bg-background/60 text-muted-foreground transition-colors",
        "hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        className
      )}
    >
      <Sun
        aria-hidden
        className={cn(
          "absolute size-4.5 transition-all duration-300",
          isDark
            ? "-rotate-90 scale-0 opacity-0"
            : "rotate-0 scale-100 opacity-100"
        )}
      />
      <Moon
        aria-hidden
        className={cn(
          "absolute size-4.5 transition-all duration-300",
          isDark
            ? "rotate-0 scale-100 opacity-100"
            : "rotate-90 scale-0 opacity-0"
        )}
      />
    </button>
  );
}
