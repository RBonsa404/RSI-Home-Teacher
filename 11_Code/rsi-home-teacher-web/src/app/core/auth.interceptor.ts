import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { Session } from './session';

const avecJeton = (req: HttpRequest<unknown>, jeton: string | null) =>
  jeton ? req.clone({ setHeaders: { Authorization: `Bearer ${jeton}` } }) : req;

/** Ajoute le jeton d'accès ; sur une 401, tente un rafraîchissement puis rejoue la requête une fois. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(Session);
  const router = inject(Router);
  if (req.url.includes('/auth/')) return next(req.clone({ withCredentials: true }));
  return next(avecJeton(req, session.jeton)).pipe(
    catchError((e: HttpErrorResponse) => {
      if (e.status !== 401) return throwError(() => e);
      return from(session.rafraichir()).pipe(switchMap(ok => {
        if (!ok) {
          router.navigateByUrl('/connexion');
          return throwError(() => e);
        }
        return next(avecJeton(req, session.jeton));
      }));
    }),
  );
};
