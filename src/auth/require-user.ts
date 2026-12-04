import { Request } from 'express';
import { DomainError } from '../errors/domain.error';
import { AuthenticatedUser } from './authenticated-user';

// El usuario siempre sale del token verificado (req.user), nunca del body.
export const requireUser = (req: Request): AuthenticatedUser => {
  if (!req.user) {
    throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
  }
  return req.user;
};
