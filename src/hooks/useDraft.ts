import { useEffect, useState } from 'react';
import { storage } from '../services/storage';

/** Estado que se guarda como borrador en localStorage (para no perder lo escrito). */
export function useDraft<T extends object>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => storage.loadDraft(key, initial));
  useEffect(() => { storage.saveDraft(key, value); }, [key, value]);
  const reset = () => setValue(initial);
  return [value, setValue, reset] as const;
}
