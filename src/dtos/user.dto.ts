import { UserRole } from '../auth/roles';

export interface CreateUserRequestDTO {
  email: string;
  nombre: string;
  rol: UserRole;
  password?: string;
  activo?: boolean;
}

// PATCH: todos los campos son opcionales, pero debe venir al menos uno.
export interface PatchUserRequestDTO {
  nombre?: string;
  rol?: UserRole;
  activo?: boolean;
  password?: string;
}

export interface UserListFilters {
  rol?: UserRole;
  activo?: boolean;
}
