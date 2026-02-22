import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  
  // Add auth token if available
  const token = localStorage.getItem('auth_token');
  const authReq = token 
    ? req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token}`)
      })
    : req;
  
  return next(authReq).pipe(
    catchError(error => {
      if (error.status === 401) {
        // Redirect to login
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};