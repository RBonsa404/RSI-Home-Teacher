import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from './session';
import { Role } from './types';

export const connecte: CanActivateFn = () => {
  const s = inject(Session);
  return s.connecte() ? true : inject(Router).parseUrl('/connexion');
};

export const invite: CanActivateFn = () => {
  const s = inject(Session);
  return s.connecte() ? inject(Router).parseUrl('/aujourdhui') : true;
};

export const role = (r: Role): CanActivateFn => () => {
  const s = inject(Session);
  return s.a(r) || s.a('ADMIN') ? true : inject(Router).parseUrl('/aujourdhui');
};
