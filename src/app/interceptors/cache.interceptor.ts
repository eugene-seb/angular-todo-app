import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, tap } from 'rxjs';
import { environment } from '../../environments/environment';

const cache = new Map<string, any>();

export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  // Only cache GET requests
  if (req.method !== 'GET') {
    return next(req);
  }

  // Check cache
  const cachedResponse = cache.get(req.url);
  if (cachedResponse) {
    const isExpired = Date.now() - cachedResponse.timestamp > environment.cacheTimeout;
    
    if (!isExpired) {
      return of(cachedResponse.response.clone());
    }
    
    cache.delete(req.url);
  }

  // Make request and cache response
  return next(req).pipe(
    tap(event => {
      if (event instanceof HttpResponse) {
        cache.set(req.url, {
          response: event,
          timestamp: Date.now()
        });
      }
    })
  );
};