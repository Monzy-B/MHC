import type { ReactNode } from 'react';

/** The exported site renders the list directly from virtual:content. */
export function ContentListContext({ children }: { field: string; children: ReactNode }) {
  return children;
}
