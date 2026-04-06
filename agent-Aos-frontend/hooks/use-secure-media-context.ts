'use client';

import { useEffect, useState } from 'react';
import { hasSecureMediaContext } from '@/lib/browser';

export function useSecureMediaContext() {
  const [isSecure, setIsSecure] = useState(false);

  useEffect(() => {
    setIsSecure(hasSecureMediaContext());
  }, []);

  return isSecure;
}
