import { useEffect } from 'react';

/** Calls `refresh` whenever the user comes back to this browser tab. */
export function useOnReturn(refresh) {
  useEffect(() => {
    const onChange = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, [refresh]);
}
