import { UserRole } from '../auth/roles';
import { UserListFilters } from '../dtos/user.dto';

// Vista pública del usuario: nunca incluye passwordHash.
export interface UserView {
  id: string;
  email: string;
  nombre: string;
  rol: UserRole;
  activo: boolean;
  createdAt: string;
}

export interface NewUser {
  email: string;
  nombre: string;
  rol: UserRole;
  activo: boolean;
  passwordHash: string | null;
}

export interface UserChanges {
  nombre?: string;
  rol?: UserRole;
  activo?: boolean;
  passwordHash?: string;
}

export interface UserAdminRepository {
  findAll(filters?: UserListFilters): Promise<UserView[]>;
  findById(id: string): Promise<UserView | null>;
  create(input: NewUser): Promise<UserView>;
  update(id: string, changes: UserChanges): Promise<UserView | null>;
}
