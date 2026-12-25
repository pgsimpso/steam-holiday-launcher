import { useSyncExternalStore } from 'react';

// Primary pointer is a finger: phones and tablets match, laptops with touchscreens don't.
const query = window.matchMedia('(pointer: coarse)');

function subscribe(onChange: () => void) {
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

export function useIsTouchVisitor(): boolean {
  return useSyncExternalStore(subscribe, () => query.matches);
}
