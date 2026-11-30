"use client";
// React 19 safe theme state for Next.js (no next-themes): provider, no-flash script, themed toaster.
// `react/primitives/theme-provider` (next-themes) stays for apps that already use it.
// The directive keeps the client boundary on this entry: tsup moves the code into shared chunks that
// carry no directive, so a server layout importing this path would otherwise evaluate them on the server.
export { ThemeProvider, useTheme, type Theme, type ResolvedTheme, type ThemeContextValue } from "./ThemeProvider";
export { ThemeScript, themeInitScript } from "./ThemeScript";
export { ThemedToaster } from "./ThemedToaster";
