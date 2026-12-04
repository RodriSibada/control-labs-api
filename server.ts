import 'dotenv/config';
import app from './src/app';
import { prisma } from './src/db/prisma';

const PORT = Number(process.env.PORT ?? 5000);

const startServer = async (): Promise<void> => {
  await prisma.$connect();
  const server = app.listen(PORT, () => {
    console.log(`🚀 Servidor ControlLabs corriendo en http://localhost:${PORT}`);
  });

  const shutdown = (signal: string): void => {
    console.info(`Señal ${signal}: cerrando servidor y conexión a PostgreSQL.`);
    server.close(() => {
      void prisma.$disconnect();
    });
  };
  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
};

startServer().catch((error: unknown) => {
  console.error(
    'No se pudo iniciar ControlLabs. Revisa DATABASE_URL en .env y que PostgreSQL esté activo.',
    error instanceof Error ? error.message : error
  );
  process.exitCode = 1;
  void prisma.$disconnect();
});
