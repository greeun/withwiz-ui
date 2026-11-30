import { describe, it, expect } from 'vitest'

const targets: Array<[string, string]> = [
  ['@withwiz/ui/react/components/ui/data-table', 'DataTable'],
  ['@withwiz/ui/react/components/ui/Button', 'Button'],
  ['@withwiz/ui/react/components/ui/Select', 'Select'],
  ['@withwiz/ui/react/components/ui/Textarea', 'Textarea'],
  ['@withwiz/ui/react/hooks/useDebounce', 'useDebounce'],
  ['@withwiz/ui/react/hooks/useTimezone', 'useTimezone'],
  ['@withwiz/ui/react/hooks/useMediaQuery', 'useMediaQuery'],
  ['@withwiz/ui/react/primitives/button', 'Button'],
  ['@withwiz/ui/react/primitives/dialog', 'Dialog'],
  ['@withwiz/ui/react/primitives/form', 'Form'],
  ['@withwiz/ui/react/primitives/use-toast', 'useToast'],
  ['@withwiz/ui/react/utils/client-utils', 'cn'],
  ['@withwiz/ui/react/theme', 'ThemeProvider'],
  ['@withwiz/ui/react/error', 'showFriendlyError'],
]

describe('@withwiz/ui exports resolve', () => {
  it.each(targets)('%s exposes %s', async (path, symbol) => {
    const mod = await import(/* @vite-ignore */ path)
    expect(mod[symbol]).toBeDefined()
  })
})
