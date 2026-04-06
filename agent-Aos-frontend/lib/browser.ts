 const LOCALHOST_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1']);

function fallbackRandomUUID() {
  const cryptoApi = globalThis.crypto;

  if (typeof cryptoApi?.getRandomValues === 'function') {
    const bytes = cryptoApi.getRandomValues(new Uint8Array(16));

    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'));
    return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`;
  }

  return `fallback-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

export function hasSecureMediaContext() {
  if (typeof window === 'undefined') {
    return true;
  }

  return window.isSecureContext || LOCALHOST_HOSTNAMES.has(window.location.hostname);
}

export function installRandomUUIDPolyfill() {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    if (typeof globalThis.crypto?.randomUUID === 'function') {
      return;
    }

    if (globalThis.crypto) {
      Object.defineProperty(globalThis.crypto, 'randomUUID', {
        configurable: true,
        value: fallbackRandomUUID,
      });
      return;
    }

    Object.defineProperty(globalThis, 'crypto', {
      configurable: true,
      value: {
        randomUUID: fallbackRandomUUID,
      },
    });
  } catch (error) {
    console.error('Failed to install crypto.randomUUID polyfill', error);
  }
}
