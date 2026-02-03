
import { PrismaClient } from '@prisma/client';

const dbUrl = "prisma+postgres://localhost:51214/?api_key=eyJkYXRhYmFzZVVybCI6InBvc3RncmVzOi8vcG9zdGdyZXM6cG9zdGdyZXNAbG9jYWxob3N0OjUxMjE0L3RlbXBsYXRlMT9zc2xtb2RlPWRpc2FibGUmY29ubmVjdGlvbl9saW1pdD0xJmNvbm5lY3RfdGltZW91dD0wJm1heF9pZGxlX2Nvbm5lY3Rpb25fbGlmZXRpbWU9MCZwb29sX3RpbWVvdXQ9MCZzaW5nbGVfdXNlX2Nvbm5lY3Rpb25zPXRydWUmc29ja2V0X3RpbWVvdXQ9MCIsIm5hbWUiOiJkZWZhdWx0Iiwic2hhZG93RGF0YWJhc2VVcmwiOiJwb3N0Z3JlczovL3Bvc3RncmVzOnBvc3RncmVzQGxvY2FsaG9zdDo1MTIxNS90ZW1wbGF0ZTE_c3NsbW9kZT1kaXNhYmxlJmNvbm5lY3Rpb25fbGltaXQ9MSZjb25uZWN0X3RpbWVvdXQ9MCZtYXhfaWRsZV9jb25uZWN0aW9uX2xpZmV0aW1lPTAmcG9vbF90aW1lb3V0PTAmc2luZ2xlX3VzZV9jb25uZWN0aW9ucz10cnVlJnNvY2tldF90aW1lb3V0PTAifQ";

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: dbUrl
        }
    }
});

async function main() {
    console.log('🌱 Seeding Test Data (Explicit URL)...');

    // 1. Create User
    const user = await prisma.user.upsert({
        where: { email: 'test@intervue.ai' },
        update: {},
        create: {
            email: 'test@intervue.ai',
            name: 'Test Intervue User',
        }
    });
    console.log('👤 User ID:', user.id);

    // 2. Create Job
    const job = await prisma.job.create({
        data: {
            title: 'Connector Test Job',
            company: 'Applesoft',
            description: 'Seed job for connector testing.',
            location: 'Remote'
        }
    });
    console.log('💼 Job ID:', job.id);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
