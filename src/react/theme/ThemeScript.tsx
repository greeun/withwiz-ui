"use client";
import * as React from "react";
import { useServerInsertedHTML } from "next/navigation";
import { DEFAULT_THEME_STORAGE_KEY, type Theme } from "./ThemeProvider";

/** The inline script that applies the stored theme before first paint. */
export function themeInitScript(storageKey: string = DEFAULT_THEME_STORAGE_KEY, defaultTheme: Theme = "light"): string {
  const key = JSON.stringify(storageKey);
  const fallback = JSON.stringify(defaultTheme);
  return `(function(){try{var t=localStorage.getItem(${key})||${fallback};var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;if(d)r.classList.add('dark');r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;
}

/**
 * Injects the no-flash theme script into the server HTML stream (Next.js App Router).
 *
 * A <script> rendered inside the component tree makes React 19 warn ("Encountered a script tag").
 * `useServerInsertedHTML` runs only during the server render and writes the script outside the
 * hydrated tree, so it still runs before paint without the warning. The callback runs on every
 * streaming flush, so a ref limits it to one insertion per request.
 *
 * **Pass `nonce` under a strict CSP.** Next.js adds nonces only to its own scripts; a tag inserted
 * here gets none, so without `nonce` the CSP blocks it and the flash prevention silently stops.
 */
export function ThemeScript({
  nonce,
  storageKey = DEFAULT_THEME_STORAGE_KEY,
  defaultTheme = "light",
}: {
  nonce?: string;
  storageKey?: string;
  defaultTheme?: Theme;
}) {
  const inserted = React.useRef(false);
  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeInitScript(storageKey, defaultTheme) }} />;
  });
  return null;
}
