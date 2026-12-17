import { useEffect, useState } from 'react';
import {
  createEmptyState,
  loadState,
  STORAGE_EVENT,
  STORAGE_KEY,
  type ArchbookState
} from '@/lib/storage';

export function useArchbookState(): ArchbookState {
  const [state, setState] = useState<ArchbookState>(() => createEmptyState());

  useEffect(() => {
    setState(loadState());

    const onCustom = (ev: Event) => {
      const custom = ev as CustomEvent<ArchbookState>;
      if (custom.detail) setState(custom.detail);
      else setState(loadState());
    };

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY) {
        setState(loadState());
      }
    };

    window.addEventListener(STORAGE_EVENT, onCustom);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(STORAGE_EVENT, onCustom);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return state;
}
