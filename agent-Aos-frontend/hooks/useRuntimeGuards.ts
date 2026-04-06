'use client';

import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { hasSecureMediaContext, installRandomUUIDPolyfill } from '@/lib/browser';

export function useRuntimeGuards() {
  const hasWarnedRef = useRef(false);

  useEffect(() => {
    installRandomUUIDPolyfill();
  }, []);

  useEffect(() => {
    if (hasWarnedRef.current || typeof window === 'undefined') {
      return;
    }

    if (!hasSecureMediaContext()) {
      hasWarnedRef.current = true;
      toast.warning('Modo chat activado', {
        description:
          'El chat funciona en HTTP, pero el microfono solo se habilita en HTTPS o localhost.',
        duration: 10000,
      });
    }
  }, []);
}
