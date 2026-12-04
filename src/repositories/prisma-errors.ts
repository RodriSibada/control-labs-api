import { Prisma } from '@prisma/client';

// P2002 = violación de unicidad, P2003 = clave foránea, P2025 = registro no encontrado.
export const hasPrismaCode = (error: unknown, code: string): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
