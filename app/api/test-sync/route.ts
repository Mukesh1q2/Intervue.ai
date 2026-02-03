import { NextResponse } from 'next/server';
import { jobService } from '@/lib/services/job-service';

export async function GET() {
    try {
        const count = await jobService.forceSync();
        return NextResponse.json({ success: true, count, message: 'Sync complete' });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
