import { Languages } from 'lucide-react';
import { setLocalePreference, type Locale } from '@/lib/storage';
import { useArchbookState } from '@/lib/useArchbookState';

interface LanguageToggleProps {
  compact?: boolean;
}

export default function LanguageToggle({ compact = false }: LanguageToggleProps) {
  const { preferences } = useArchbookState();
  const locale: Locale = preferences.locale;
  const nextLocale: Locale = locale === 'en' ? 'pt-BR' : 'en';

  const handleToggle = () => {
    setLocalePreference(nextLocale);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={
        locale === 'en'
          ? 'Switch language to Portuguese (Brazil)'
          : 'Trocar idioma para Inglês'
      }
      title={
        locale === 'en'
          ? 'Switch to Português (BR)'
          : 'Switch to English'
      }
      className={[
        'btn-secondary flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[9px] text-[11px] font-bold tracking-tight',
        compact ? 'px-2' : 'px-2.5'
      ].join(' ')}
    >
      <Languages className="h-3.5 w-3.5 text-[var(--ink-2)]" />
      <span>{locale === 'en' ? 'EN' : 'PT-BR'}</span>
    </button>
  );
}
