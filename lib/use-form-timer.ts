"use client";

import { useEffect, useRef } from "react";

/**
 * How long the form has been open, sent with each submission as `_elapsed` (see lib/spam-guard.ts). People take
 * several seconds; bots submit instantly. Call the returned function when submitting.
 */
export function useFormTimer(): () => number {
  const openedAt = useRef<number | null>(null);
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  return () => (openedAt.current === null ? 0 : Date.now() - openedAt.current);
}
