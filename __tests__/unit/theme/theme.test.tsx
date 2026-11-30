/**
 * react/theme 유닛테스트 — 저장값 동기화·html 클래스·system 추적·no-flash 스크립트·토스터 테마.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';

const inserted: Array<() => ReactNode> = [];
vi.mock('next/navigation', () => ({
  useServerInsertedHTML: (cb: () => ReactNode) => inserted.push(cb),
}));
const toasterProps: Array<Record<string, unknown>> = [];
vi.mock('sonner', () => ({
  Toaster: (props: Record<string, unknown>) => {
    toasterProps.push(props);
    return null;
  },
}));

import {
  ThemeProvider,
  ThemeScript,
  ThemedToaster,
  themeInitScript,
  useTheme,
} from '@withwiz/ui/react/theme';

let prefersDark = false;
const listeners = new Set<() => void>();

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
  document.documentElement.style.colorScheme = '';
  prefersDark = false;
  listeners.clear();
  inserted.length = 0;
  toasterProps.length = 0;
  window.matchMedia = vi.fn().mockImplementation(() => ({
    get matches() {
      return prefersDark;
    },
    addEventListener: (_: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
  })) as unknown as typeof window.matchMedia;
});

function Probe() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="state">{`${theme}/${resolvedTheme}`}</span>
      <button onClick={() => setTheme('dark')}>dark</button>
      <button onClick={() => setTheme('system')}>system</button>
    </div>
  );
}

describe('ThemeProvider', () => {
  it('마운트 뒤 저장값을 읽어 html 에 dark 클래스와 color-scheme 을 적용한다', () => {
    localStorage.setItem('theme', 'dark');
    render(<ThemeProvider><Probe /></ThemeProvider>);
    expect(screen.getByTestId('state')).toHaveTextContent('dark/dark');
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });

  it('저장값이 없거나 잘못되면 defaultTheme 을 쓴다', () => {
    localStorage.setItem('theme', 'purple');
    render(<ThemeProvider defaultTheme="light"><Probe /></ThemeProvider>);
    expect(screen.getByTestId('state')).toHaveTextContent('light/light');
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('setTheme 은 storageKey 에 저장하고 즉시 적용한다', async () => {
    render(<ThemeProvider storageKey="app-theme"><Probe /></ThemeProvider>);
    await userEvent.click(screen.getByText('dark'));
    expect(localStorage.getItem('app-theme')).toBe('dark');
    expect(localStorage.getItem('theme')).toBeNull();
    expect(document.documentElement).toHaveClass('dark');
  });

  it('system 이면 OS 변경을 따라간다', async () => {
    render(<ThemeProvider><Probe /></ThemeProvider>);
    await userEvent.click(screen.getByText('system'));
    expect(screen.getByTestId('state')).toHaveTextContent('system/light');
    prefersDark = true;
    act(() => listeners.forEach((cb) => cb()));
    expect(screen.getByTestId('state')).toHaveTextContent('system/dark');
    expect(document.documentElement).toHaveClass('dark');
  });

  it('Provider 밖의 useTheme 은 던진다', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow('useTheme must be used within ThemeProvider');
    spy.mockRestore();
  });
});

describe('ThemeScript', () => {
  it('스트림 flush 가 여러 번이어도 nonce 를 붙인 스크립트를 한 번만 넣는다', () => {
    render(<ThemeScript nonce="abc" storageKey="k" defaultTheme="dark" />);
    const first = inserted[0]() as { props: { nonce: string; dangerouslySetInnerHTML: { __html: string } } };
    expect(first.props.nonce).toBe('abc');
    expect(first.props.dangerouslySetInnerHTML.__html).toBe(themeInitScript('k', 'dark'));
    expect(inserted[0]()).toBeNull();
  });

  it('themeInitScript 는 저장값(없으면 기본값)으로 paint 전에 클래스를 적용한다', () => {
    new Function(themeInitScript('theme', 'dark'))();
    expect(document.documentElement).toHaveClass('dark');
    document.documentElement.className = '';
    localStorage.setItem('theme', 'light');
    new Function(themeInitScript('theme', 'dark'))();
    expect(document.documentElement).not.toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('light');
  });
});

describe('ThemedToaster', () => {
  it('해석된 테마를 sonner 에 넘기고 나머지 props 는 그대로 전달한다', () => {
    localStorage.setItem('theme', 'dark');
    render(<ThemeProvider><ThemedToaster richColors position="top-center" /></ThemeProvider>);
    expect(toasterProps.at(-1)).toMatchObject({ theme: 'dark', richColors: true, position: 'top-center' });
  });
});
