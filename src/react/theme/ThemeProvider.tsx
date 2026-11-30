"use client";
import * as React from "react";

/**
 * Lightweight theme context for React 19 + Next.js (a replacement for next-themes).
 *
 * next-themes renders an inline <script> from a client component, which React 19 reports as
 * "Encountered a script tag while rendering React component". Here the no-flash script is
 * injected outside the component tree by `ThemeScript` (useServerInsertedHTML), and this
 * provider only keeps state: the stored choice in localStorage, the `dark` class and
 * `color-scheme` on <html>, and OS changes while the choice is `system`.
 *
 * Render `ThemeScript` with the same `storageKey` and `defaultTheme` so the first paint and
 * the hydrated state agree.
 */
export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export type ThemeContextValue = {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (t: Theme) => void;
};

export const DEFAULT_THEME_STORAGE_KEY = "theme";

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark" || value === "system";
}

/** Sets the `dark` class and `color-scheme` on <html> and returns the resolved theme. */
function applyTheme(theme: Theme): ResolvedTheme {
  const dark = theme === "dark" || (theme === "system" && systemPrefersDark());
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
  return dark ? "dark" : "light";
}

export function ThemeProvider({
  children,
  defaultTheme = "light",
  storageKey = DEFAULT_THEME_STORAGE_KEY,
}: {
  children: React.ReactNode;
  defaultTheme?: Theme;
  /** localStorage key for the user's choice. Pass the same value to `ThemeScript`. */
  storageKey?: string;
}) {
  // Server render and first client render use defaultTheme so hydration matches; the stored
  // choice is read after mount.
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme);
  const [resolvedTheme, setResolvedTheme] = React.useState<ResolvedTheme>(
    defaultTheme === "dark" ? "dark" : "light",
  );

  React.useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    const stored = isTheme(raw) ? raw : defaultTheme;
    // Syncing client-only storage into state after hydration is the point of this effect.
    setThemeState(stored);
    setResolvedTheme(applyTheme(stored));
  }, [defaultTheme, storageKey]);

  // Follow OS changes while the choice is `system`.
  React.useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setResolvedTheme(applyTheme("system"));
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme]);

  const setTheme = React.useCallback(
    (t: Theme) => {
      localStorage.setItem(storageKey, t);
      setThemeState(t);
      setResolvedTheme(applyTheme(t));
    },
    [storageKey],
  );

  const value = React.useMemo<ThemeContextValue>(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Current theme state. Throws outside `ThemeProvider`. */
export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
