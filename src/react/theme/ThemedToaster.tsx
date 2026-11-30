"use client";
import { Toaster, type ToasterProps } from "sonner";
import { useTheme } from "./ThemeProvider";

/** sonner Toaster that follows `ThemeProvider` (dark toasts in dark mode). Other props pass through. */
export function ThemedToaster(props: Omit<ToasterProps, "theme">) {
  const { resolvedTheme } = useTheme();
  return <Toaster {...props} theme={resolvedTheme} />;
}
