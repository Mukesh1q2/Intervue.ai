
import { NextRequest, NextResponse } from 'next/server';
import { jobService } from '@/lib/services/job-service';
import { JobFilters } from '@/lib/types';

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
    // Authentication Check
    // Authentication Check (Optional - Public Access Allowed)
    const session = await getServerSession(authOptions);
    // if (!session || !session.user) {
    //     return NextResponse.json({
    //         success: false,
    //         error: 'Unauthorized'
    //     }, { status: 401 });
    // }

    try {
        const searchParams = request.nextUrl.searchParams;

        const filters: JobFilters = {
            query: searchParams.get('q') || undefined,
            location: searchParams.get('location') || undefined,
            isRemote: searchParams.has('remote') ? searchParams.get('remote') === 'true' : undefined,
            experienceLevel: searchParams.getAll('level'),
            jobType: searchParams.getAll('type'),
            sortBy: searchParams.get('sort') as 'relevance' | 'date' | 'salary' || undefined,
        };

        const jobs = await jobService.searchJobs(filters);

        return NextResponse.json({
            success: true,
            data: jobs,
            count: jobs.length
        });

    } catch (error: any) {
        console.error('Job Search Error:', error);
        return NextResponse.json({
            success: false,
            error: error.message || 'Failed to fetch jobs'
        }, { status: 500 });
    }
}
