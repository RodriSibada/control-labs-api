import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

// Una única instancia compartida: Prisma gestiona el pool de conexiones.
// DATABASE_URL se lee desde .env (ver .env.example).
export const prisma = new PrismaClient();
