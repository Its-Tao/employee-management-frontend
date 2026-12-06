
import { inject } from '@angular/core';
import {
  HttpInterceptorFn
} from '@angular/common/http';

import { AuthService } from './auth.service';
import { API_BASE_URL } from '../core/api-config';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const apiBaseUrl = inject(API_BASE_URL);

  const token = authService.getToken();

  if (token && req.url.startsWith(apiBaseUrl)) {

    const clonedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next(clonedRequest);
  }

  return next(req);
};
