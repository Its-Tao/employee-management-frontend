import { InjectionToken } from '@angular/core';

/**
 * Injection token for the backend base URL.
 * All frontend HTTP requests are built from this single value so the whole
 * application talks to the same backend. Change `useValue` in app.config.ts
 * (or provide a different value at bootstrap) to point to another backend.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL');
