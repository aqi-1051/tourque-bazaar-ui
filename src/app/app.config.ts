import {isPlatformBrowser} from '@angular/common';
import {
  ApplicationConfig,
  PLATFORM_ID,
  inject,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  PreloadAllModules,
  provideRouter,
  withInMemoryScrolling,
  withNavigationErrorHandler,
  withPreloading,
} from '@angular/router';

import {routes} from './app.routes';

const CHUNK_RELOAD_KEY = 'tb_chunk_reload_at';

function isChunkLoadError(err: unknown): boolean {
  const message =
    err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  return (
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('ChunkLoadError')
  );
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withPreloading(PreloadAllModules),
      withInMemoryScrolling({
        anchorScrolling: 'enabled',
        scrollPositionRestoration: 'enabled',
      }),
      withNavigationErrorHandler((navigationError) => {
        const platformId = inject(PLATFORM_ID);
        if (!isPlatformBrowser(platformId)) {
          return;
        }
        if (!isChunkLoadError(navigationError.error)) {
          return;
        }
        const targetUrl = navigationError.url;
        if (!targetUrl.startsWith('/') || targetUrl.startsWith('//')) {
          return;
        }
        try {
          const lastReload = Number(
            window.sessionStorage.getItem(CHUNK_RELOAD_KEY) ?? '0',
          );
          const now = Date.now();
          if (now - lastReload > 10_000) {
            window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
            window.location.assign(targetUrl);
          }
        } catch {
          // Ignore storage access errors in restricted contexts
        }
      }),
    ),
  ],
};
