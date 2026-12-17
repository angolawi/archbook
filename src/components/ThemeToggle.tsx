import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { loadState, setThemePreference, type ThemePreference } from '@/lib/storage';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<ThemePreference>('light');

  useEffect(() => {
    const currentAttr = document.documentElement.dataset.theme;
    if (currentAttr === 'dark' || currentAttr === 'light') {
      setTheme(currentAttr);
    } else {
      const stored = loadState().preferences.theme;
      setTheme(stored);
      document.documentElement.dataset.theme = stored;
    }
  }, []);

  const toggle = () => {
    const next: ThemePreference = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    setThemePreference(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      className="btn-secondary grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-[9px]"
    >
      {theme === 'dark' ? (
        <Sun className="h-4 w-4 text-[var(--tone-warn)]" />
      ) : (
        <Moon className="h-4 w-4 text-[var(--ink-2)]" />
      )}
    </button>
  );
}
