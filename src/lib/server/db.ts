// import { PrismaClient } from '@prisma/client'

// const globalForPrisma = globalThis as unknown as {
//   prisma: PrismaClient | undefined
// }

// /**
//  * Prisma client singleton.
//  *
//  * Query logging is enabled only in development to keep production stdout
//  * clean. The instance is cached on `globalThis` to survive Next.js
//  * dev hot-reload without exhausting DB connections.
//  */
// export const db =
//   globalForPrisma.prisma ??
//   new PrismaClient({
//     log: ['error', 'warn'],
//   })

// if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db