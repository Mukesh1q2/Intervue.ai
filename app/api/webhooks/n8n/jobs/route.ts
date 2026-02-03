import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// Secret key for securing the webhook
const WEBHOOK_SECRET = process.env.N8N_WEBHOOK_SECRET || 'intervue-n8n-inbound-secret';

interface JobPayload {
    title: string;
    company: string;
    location?: string;
    description: string;
    salary?: string;
    source?: string;
    link?: string;
    requirements?: string;
    isRemote?: boolean;
}

export async function POST(req: NextRequest) {
    try {
        // 1. Security Check
        const authHeader = req.headers.get('x-webhook-secret');
        if (authHeader !== WEBHOOK_SECRET) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // 2. Parse Payload
        const body = await req.json();
        const jobs: JobPayload[] = Array.isArray(body.jobs) ? body.jobs : [body];

        console.log(`📦 [Webhook] Received ${jobs.length} jobs from Scout Agent`);

        // 3. Upsert Jobs
        const results = await Promise.all(jobs.map(async (job) => {
            return prisma.job.create({
                data: {
                    title: job.title,
                    company: job.company,
                    location: job.location,
                    description: job.description,
                    salary: job.salary,
                    source: job.source || 'Scout Agent',
                    link: job.link,
                    requirements: job.requirements,
                    type: job.isRemote ? 'Remote' : 'On-site'
                }
            });
        }));

        console.log(`✅ [Webhook] Processed ${results.length} jobs`);

        return NextResponse.json({
            success: true,
            count: results.length,
            ids: results.map(j => j.id)
        });

    } catch (error) {
        console.error('❌ [Webhook] Error processing jobs:', error);
        return NextResponse.json({
            error: 'Internal Server Error',
            details: error instanceof Error ? error.message : String(error)
        }, { status: 500 });
    }
}
