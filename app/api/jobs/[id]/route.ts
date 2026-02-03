
import { NextRequest, NextResponse } from 'next/server';
import { jobService } from '@/lib/services/job-service';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const id = params.id;
        const job = await jobService.getJobById(id);

        if (!job) {
            return NextResponse.json({
                success: false,
                error: 'Job not found'
            }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            data: job
        });

    } catch (error: any) {
        console.error('Job Detail Error:', error);
        return NextResponse.json({
            success: false,
            error: error.message || 'Failed to fetch job'
        }, { status: 500 });
    }
}
