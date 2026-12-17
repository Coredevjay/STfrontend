'use client';

import { useEffect } from 'react';
import { registerServiceWorker } from '@/lib/pwa/register-service-worker';

/** Mounts once in the root provider tree; renders nothing. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    registerServiceWorker();
  }, []);

  return null;
}
