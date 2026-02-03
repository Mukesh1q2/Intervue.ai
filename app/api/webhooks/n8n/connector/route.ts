
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// Secret key for securing the webhook
const WEBHOOK_SECRET = process.env.N8N_WEBHOOK_SECRET || 'intervue-n8n-inbound-secret';

interface OutreachPayload {
    userId: string;
    jobId?: string;
    type: string; // 'email' | 'linkedin_msg'
    recipient?: string;
    subject?: string;
    content: string;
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
        const drafts: OutreachPayload[] = Array.isArray(body.drafts) ? body.drafts : [body];

        console.log(`📡 [Connector] Received ${drafts.length} outreach drafts`);

        // 3. Save Drafts
        const results = await Promise.all(drafts.map(async (draft) => {
            // Verify user exists first to prevent FK errors? 
            // Prisma will throw if userId is invalid.
            return prisma.outreach.create({
                data: {
                    userId: draft.userId,
                    jobId: draft.jobId,
                    type: draft.type || 'email',
                    recipient: draft.recipient,
                    subject: draft.subject,
                    content: draft.content,
                    status: 'draft'
                }
            });
        }));

        console.log(`✅ [Connector] Saved ${results.length} drafts`);

        return NextResponse.json({
            success: true,
            count: results.length,
            ids: results.map(d => d.id)
        });

    } catch (error) {
        console.error('❌ [Connector] Error saving drafts:', error);
        return NextResponse.json({
            error: 'Internal Server Error',
            details: error instanceof Error ? error.message : String(error)
        }, { status: 500 });
    }
}
