#!/bin/sh
set -e
npx prisma migrate deploy --schema database/prisma/schema.prisma
if [ "$RUN_SEED" = "true" ]; then
  npx prisma db seed
fi
exec "$@"
