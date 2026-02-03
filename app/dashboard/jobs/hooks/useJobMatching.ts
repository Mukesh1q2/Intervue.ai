
import { useMemo } from 'react';
import { useResumeStore } from '@/lib/store';
import { matchingService } from '@/lib/services/matching-service';
import { JobListing, JobMatchScore } from '@/lib/types';

export function useJobMatching(jobs: JobListing[]) {
    const { resumeData } = useResumeStore();

    const matchedJobs = useMemo(() => {
        if (!resumeData) return jobs.map(job => ({ ...job, matchScore: undefined }));

        return jobs.map(job => {
            const score = matchingService.calculateFitScore(resumeData, job);
            return {
                ...job,
                matchScore: score
            };
        });
    }, [jobs, resumeData]);

    return matchedJobs;
}

export function useSingleJobMatch(job: JobListing | null) {
    const { resumeData } = useResumeStore();

    const matchScore = useMemo(() => {
        if (!resumeData || !job) return null;
        return matchingService.calculateFitScore(resumeData, job);
    }, [job, resumeData]);

    return matchScore;
}
