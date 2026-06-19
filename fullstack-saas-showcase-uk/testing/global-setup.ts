import { execSync } from 'node:child_process';
import path from 'node:path';

export default async function globalSetup(): Promise<void> {
  const root = path.resolve(__dirname, '..');

  execSync('npx prisma migrate deploy --schema database/prisma/schema.prisma', {
    cwd: root,
    env: process.env,
    stdio: 'inherit',
  });

  execSync('npx ts-node database/prisma/seed.ts', {
    cwd: root,
    env: process.env,
    stdio: 'inherit',
  });
}
