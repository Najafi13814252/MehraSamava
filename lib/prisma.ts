import "dotenv/config"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../generated/prisma/client"

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined
}

function createPrismaClient() {
    const connectionString = process.env.DATABASE_URL

    if (!connectionString) {
        throw new Error("DATABASE_URL is not defined")
    }

    const adapter = new PrismaPg({
        connectionString,
        max: 5,
        connectionTimeoutMillis: 10_000,
        idleTimeoutMillis: 30_000,
    })

    return new PrismaClient({ adapter })
}

function getPrismaClient() {
    if (!globalForPrisma.prisma) {
        globalForPrisma.prisma = createPrismaClient()
    }

    return globalForPrisma.prisma
}

const prisma = new Proxy({} as PrismaClient, {
    get(_target, prop) {
        const client = getPrismaClient()
        const value = Reflect.get(client, prop)

        return typeof value === "function" ? value.bind(client) : value
    },
})

export { prisma }
