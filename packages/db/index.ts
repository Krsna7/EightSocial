import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient() {
  // ?pgbouncer=true is a Prisma-internal flag — the pg driver adapter
  // connects directly so we strip it from the URL.
  const connectionString = (process.env.DATABASE_URL ?? '')
    .replace('?pgbouncer=true', '')
    .replace('&pgbouncer=true', '')

  const adapter = new PrismaPg({ connectionString })
  return new PrismaClient({ adapter })
}

export const db = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
