
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    try {
        console.log('🔄 Connecting to Prisma...');
        const count = await prisma.job.count();
        console.log(`✅ Connection Successful! Found ${count} jobs.`);
    } catch (e) {
        console.error('❌ Connection Failed:', e);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
