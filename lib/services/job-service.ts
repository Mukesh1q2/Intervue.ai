import Prisma from '@/lib/prisma';
import { JobListing, JobFilters } from '../types';
import { adzunaService } from './adzuna-service';
import { atsAggregator } from './ats-service';
import { MOCK_JOBS } from '@/lib/data/mock-jobs';

/**
 * Service to handle job fetching, search, and filtering.
 * Now acts as a System of Record, syncing external jobs to Prisma DB.
 */
export class JobService {

    // Simple in-memory cache for API results to avoid rate limits
    // But primary source is DB
    private cache: Map<string, { data: JobListing[], timestamp: number }> = new Map();
    private TTL = 10 * 60 * 1000; // 10 minutes

    async searchJobs(filters?: JobFilters): Promise<JobListing[]> {
        try {
            // 1. Try to fetch from DB first (Scout's internal memory)
            let dbJobs: JobListing[] = [];

            try {
                dbJobs = await this.fetchFromDB(filters);
            } catch (dbError) {
                console.warn("Scout: DB Fetch failed, using mocks independent of sync", dbError);
                // If DB fails completely, fallback immediately to mocks without syncing
                return this.filterMockJobs(MOCK_JOBS, filters);
            }

            // 2. If DB is empty or explicitly requested, fetch from External and Sync
            // Sync if we have fewer than 50 jobs to ensure we have a good pool
            if (dbJobs.filter(j => (j.source as any) !== 'internal_synthetic').length < 50) {
                console.log("Scout: DB Cache low or mostly mock (count < 50), scanning external sources...");
                // Don't await sync if we want fast response, but for now we await to ensure data is there
                await this.syncExternalJobs(filters);
                try {
                    dbJobs = await this.fetchFromDB(filters);
                    console.log(`Scout: Refetched from DB after sync. Count: ${dbJobs.length}`);
                } catch (e) {
                    console.error("Scout: Refetch failed", e);
                    dbJobs = MOCK_JOBS; // Last resort
                }
            }

            if (dbJobs.length === 0) {
                return this.filterMockJobs(MOCK_JOBS, filters);
            }

            return dbJobs;
        } catch (error) {
            console.error("Scout: Critical DB Failure, failing over to Stable Mocks", error);
            // Fallback to strict mocks if DB is completely dead (e.g. table missing)
            return this.filterMockJobs(MOCK_JOBS, filters);
        }
    }

    private filterMockJobs(jobs: JobListing[], filters?: JobFilters): JobListing[] {
        if (!filters) return jobs;
        return jobs.filter(j => {
            const matchQuery = !filters.query || j.title.toLowerCase().includes(filters.query.toLowerCase()) || j.company.toLowerCase().includes(filters.query.toLowerCase());
            const matchLoc = !filters.location || j.location.toLowerCase().includes(filters.location.toLowerCase());
            const matchRemote = filters.isRemote === undefined || j.isRemote === filters.isRemote;
            return matchQuery && matchLoc && matchRemote;
        });
    }

    private async fetchFromDB(filters?: JobFilters): Promise<JobListing[]> {
        const whereClause: any = {};

        if (filters?.query) {
            whereClause.OR = [
                { title: { contains: filters.query, mode: 'insensitive' } },
                { company: { contains: filters.query, mode: 'insensitive' } },
                { description: { contains: filters.query, mode: 'insensitive' } },
            ];
        }

        if (filters?.location) {
            whereClause.location = { contains: filters.location, mode: 'insensitive' };
        }

        if (filters?.isRemote !== undefined) {
            if (filters.isRemote) {
                whereClause.type = { contains: 'Remote', mode: 'insensitive' };
            }
        }

        const jobs = await Prisma.job.findMany({
            where: whereClause,
            orderBy: { createdAt: 'desc' },
            take: 200 // Increased limit as requested
        });

        // Map Prisma Job to JobListing
        return jobs.map(j => ({
            id: j.id,
            source: (j.source as any) || 'internal',
            sourceId: j.id,
            title: j.title,
            company: j.company,
            location: j.location || '',
            country: 'India',
            isRemote: j.type?.toLowerCase().includes('remote') || false,
            isIndia: j.location?.toLowerCase().includes('india') || false,
            salary_min: j.salary ? parseInt(j.salary.replace(/[^0-9]/g, '')) : undefined,
            description: j.description,
            requirements: j.requirements ? JSON.parse(j.requirements) : [],
            apply_url: j.link || '#',
            posted_at: j.createdAt.toISOString(),
            experience_level: 'Mid',
            skills_detected: [],
        }));
    }

    private async syncExternalJobs(filters?: JobFilters) {
        try {
            console.log("Scout: Starting external sync...");
            const count = await Prisma.job.count();
            if (count < 5) {
                await this.seedMockData();
            }

            const [adzunaJobs, atsJobs] = await Promise.all([
                adzunaService.searchJobs(filters || {}),
                atsAggregator.fetchAllJobs(filters)
            ]);

            const allExternal = [...atsJobs, ...adzunaJobs];
            console.log(`Scout: Found ${allExternal.length} external jobs (${adzunaJobs.length} Adzuna, ${atsJobs.length} ATS). Syncing to DB...`);

            // Upsert into DB
            for (const job of allExternal) {
                // Avoid duplicates by title+company
                const existing = await Prisma.job.findFirst({
                    where: {
                        title: job.title,
                        company: job.company
                    }
                });

                if (!existing) {
                    await Prisma.job.create({
                        data: {
                            title: job.title,
                            company: job.company,
                            location: job.location,
                            type: job.isRemote ? 'Remote' : 'On-site',
                            salary: job.salary_min ? `${job.salary_currency} ${job.salary_min}` : null,
                            description: job.description,
                            requirements: JSON.stringify(job.requirements || []),
                            source: job.source,
                            link: job.apply_url,
                        }
                    });
                }
            }
            console.log("Scout: Sync complete.");

        } catch (error) {
            console.error("Scout Sync Error:", error);
        }
    }

    private async seedMockData() {
        // Use stable MOCK_JOBS for seeding
        console.log(`Scout: Seeding stable mock jobs...`);

        for (const job of MOCK_JOBS) {
            const existing = await Prisma.job.findFirst({
                where: { id: job.id }
            });

            if (!existing) {
                await Prisma.job.create({
                    data: {
                        id: job.id, // Explicitly use our stable IDs
                        title: job.title,
                        company: job.company,
                        location: job.location,
                        type: job.isRemote ? 'Remote' : 'On-site',
                        salary: `${job.salary_currency} ${job.salary_min}-${job.salary_max}`,
                        description: job.description,
                        requirements: JSON.stringify(job.requirements),
                        source: 'internal_synthetic',
                        link: job.apply_url
                    }
                });
            }
        }
    }

    async getJobById(id: string): Promise<JobListing | null> {
        try {
            const j = await Prisma.job.findUnique({ where: { id } });
            if (!j) {
                // FALLBACK: Check stable mocks if not in DB
                const mock = MOCK_JOBS.find(mj => mj.id === id);
                if (mock) return mock;
                return null;
            }

            return {
                id: j.id,
                source: (j.source as any) || 'internal',
                sourceId: j.id,
                title: j.title,
                company: j.company,
                location: j.location || '',
                country: 'India',
                isRemote: j.type?.toLowerCase().includes('remote') || false,
                isIndia: j.location?.toLowerCase().includes('india') || false,
                salary_min: j.salary ? parseInt(j.salary.replace(/[^0-9]/g, '')) : undefined,
                description: j.description,
                requirements: j.requirements ? JSON.parse(j.requirements) : [],
                apply_url: j.link || '#',
                posted_at: j.createdAt.toISOString(),
                experience_level: 'Mid',
                skills_detected: [],
            };
        } catch (e) {
            // Fallback if DB is down
            const mock = MOCK_JOBS.find(mj => mj.id === id);
            if (mock) return mock;
            return null;
        }
    }

    public async forceSync() {
        console.log("Scout: Force sync initiated");
        await this.syncExternalJobs();
        return await Prisma.job.count();
    }

    // Deprecated but kept for type compatibility if needed
    private generateSyntheticJobs(count: number): JobListing[] {
        return MOCK_JOBS;
    }

    private getMockJobs(): JobListing[] {
        return MOCK_JOBS;
    }
}

export const jobService = new JobService();
