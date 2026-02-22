// src/app/app.config.ts

import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  ErrorHandler,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter } from '@angular/router';
import Aura from '@primeuix/themes/aura';
import { routes } from './app.routes';

// PrimeNG providers
import { ConfirmationService, MessageService } from 'primeng/api';

// Custom services
import { AnalyticsService } from './services/analytics.service';
import { ErrorTrackingService } from './services/error-tracking.service';
import { KeyboardShortcutsService } from './services/keyboard-shortcuts.service';
import { SyncService } from './services/sync.service';
import { ThemeService } from './services/theme.service';

// HTTP Interceptors
import { authInterceptor } from './interceptors/auth.interceptor';
import { cacheInterceptor } from './interceptors/cache.interceptor';
import { providePrimeNG } from 'primeng/config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor, cacheInterceptor])),
    

    // PrimeNG Services
    MessageService,
    ConfirmationService,

    // Custom Services
    { provide: ErrorHandler, useClass: ErrorTrackingService },
    KeyboardShortcutsService,
    SyncService,
    ThemeService,
    AnalyticsService,

    // Initializers
    {
      provide: 'APP_INITIALIZER',
      useFactory: (syncService: SyncService) => () => syncService,
      deps: [SyncService],
      multi: true,
    },

    provideAnimationsAsync(),
    providePrimeNG({
      theme: {
        preset: Aura,
        options: {
          prefix: 'p',
          darkModeSelector: 'system',
          cssLayer: false,
        },
      },
      ripple: true,
      zIndex: {
        modal: 1100, // dialog, sidebar
        overlay: 1000, // dropdown, overlaypanel
        menu: 1000, // overlay menus
        tooltip: 1100, // tooltip
      },
    }),
  ],
};
