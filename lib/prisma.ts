import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
};

// Lazy initialization - only creates client when first accessed
function getPrismaClient() {
    if (!globalForPrisma.prisma) {
        globalForPrisma.prisma = new PrismaClient({
            log: ['error', 'warn'],
        });
    }
    return globalForPrisma.prisma;
}

// Export a proxy that lazily initializes on first property access
const prisma = new Proxy({} as PrismaClient, {
    get(target, prop) {
        const client = getPrismaClient();
        return (client as any)[prop];
    }
});

export default prisma;
