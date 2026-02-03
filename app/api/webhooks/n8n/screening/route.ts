import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// Secret key for securing the webhook (In prod, use env var N8N_WEBHOOK_SECRET)
const WEBHOOK_SECRET = process.env.N8N_WEBHOOK_SECRET || 'intervue-n8n-inbound-secret';

interface ScreeningPayload {
    candidate: {
        name: string;
        email: string;
        phone?: string;
        experience?: number;
        skills?: string[];
        resumeText?: string;
    };
    evaluation: {
        score: number;
        recommendation: string;
        strengths: string[];
        weaknesses: string[];
        summary: string;
    };
    decision: string; // "Interview" | "Reject"
    source?: string;
}

export async function POST(req: NextRequest) {
    try {
        // 1. Security Check
        const authHeader = req.headers.get('x-webhook-secret');
        if (authHeader !== WEBHOOK_SECRET) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // 2. Parse Payload
        const body: ScreeningPayload = await req.json();
        console.log('📦 [Webhook] Received Screening Result:', body.candidate.email);

        const { candidate, evaluation, decision } = body;

        // 3. Upsert Candidate in Database
        const result = await prisma.candidate.upsert({
            where: { email: candidate.email },
            update: {
                name: candidate.name,
                phone: candidate.phone,
                resumeText: candidate.resumeText,
                skills: candidate.skills || [],
                experienceYears: typeof candidate.experience === 'number' ? candidate.experience : 0,

                // Update specific scoring if re-evaluated
                screeningScore: evaluation.score,
                decision: decision.toUpperCase(),
                aiSummary: evaluation.summary,
                aiStrengths: evaluation.strengths,
                aiWeaknesses: evaluation.weaknesses,

                status: decision.toUpperCase() === 'INTERVIEW' ? 'INTERVIEW_READY' : 'SCREENED'
            },
            create: {
                name: candidate.name,
                email: candidate.email,
                phone: candidate.phone,
                resumeText: candidate.resumeText,
                skills: candidate.skills || [],
                experienceYears: typeof candidate.experience === 'number' ? candidate.experience : 0,

                screeningScore: evaluation.score,
                decision: decision.toUpperCase(),
                aiSummary: evaluation.summary,
                aiStrengths: evaluation.strengths,
                aiWeaknesses: evaluation.weaknesses,

                status: decision.toUpperCase() === 'INTERVIEW' ? 'INTERVIEW_READY' : 'NEW',
                source: 'N8N_AUTOMATION'
            }
        });

        console.log('✅ [Webhook] Candidate Processed:', result.id);

        return NextResponse.json({
            success: true,
            candidateId: result.id,
            status: result.status
        });

    } catch (error) {
        console.error('❌ [Webhook] Error processing screening:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
