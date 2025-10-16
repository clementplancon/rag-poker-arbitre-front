import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { AuthService } from '../services/auth.service';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const tok = auth.token();
  if (tok) {
    const authReq = req.clone({
      setHeaders: { Authorization: `Bearer ${tok}` },
    });
    return next(authReq);
  }
  return next(req);
};
