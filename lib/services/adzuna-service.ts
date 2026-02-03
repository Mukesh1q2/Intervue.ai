
import axios from 'axios';
import { JobListing, JobFilters } from '../types';

const ADZUNA_APP_ID = process.env.NEXT_PUBLIC_ADZUNA_APP_ID;
const ADZUNA_API_KEY = process.env.NEXT_PUBLIC_ADZUNA_API_KEY;
const BASE_URL = 'https://api.adzuna.com/v1/api/jobs';

export class AdzunaService {
    async searchJobs(filters: JobFilters): Promise<JobListing[]> {
        if (!ADZUNA_APP_ID || !ADZUNA_API_KEY) {
            console.warn('Adzuna credentials missing');
            return [];
        }

        try {
            // Strict Country Mapping
            let country = 'us'; // Default
            const loc = (filters.location || '').toLowerCase();

            if (loc.includes('india') || loc.includes('bangalore') || loc.includes('mumbai') || loc.includes('delhi')) {
                country = 'in';
            } else if (loc.includes('united kingdom') || loc.includes('london')) {
                country = 'gb';
            } else if (loc.includes('canada')) {
                country = 'ca';
            } else if (loc.includes('germany')) {
                country = 'de';
            }

            const results: JobListing[] = [];
            const MAX_PAGES = 5; // Fetch up to 5 pages to get ~100 jobs (20 per page)
            const RESULTS_PER_PAGE = 20;

            for (let page = 1; page <= MAX_PAGES; page++) {
                let url = `${BASE_URL}/${country}/search/${page}?app_id=${ADZUNA_APP_ID}&app_key=${ADZUNA_API_KEY}&results_per_page=${RESULTS_PER_PAGE}&content-type=application/json`;

                if (filters.query) {
                    url += `&what=${encodeURIComponent(filters.query)}`;
                }
                if (filters.location) {
                    url += `&where=${encodeURIComponent(filters.location)}`;
                }
                if (filters.salaryMin) {
                    url += `&salary_min=${filters.salaryMin}`;
                }

                const response = await axios.get(url);

                if (!response.data || !response.data.results) {
                    break;
                }

                let pageResults = response.data.results.map((job: any) => this.transformJob(job));

                if (country === 'in') {
                    pageResults = pageResults.filter((j: JobListing) => j.isIndia || j.location.toLowerCase().includes('india'));
                }

                results.push(...pageResults);

                // Assuming if we get fewer results than requested, we've hit the end
                if (response.data.results.length < RESULTS_PER_PAGE) {
                    break;
                }
            }

            return results;
        } catch (error) {
            console.error('Adzuna API Error:', error);
            return [];
        }
    }

    private transformJob(adzunaJob: any): JobListing {
        // Basic cleanup of title and description
        const cleanTitle = adzunaJob.title.replace(/<\/?[^>]+(>|$)/g, "").replace(/&amp;/g, '&');
        const cleanDescription = adzunaJob.description.replace(/<\/?[^>]+(>|$)/g, "").replace(/&amp;/g, '&');

        return {
            id: `adzuna_${adzunaJob.id}`,
            source: 'adzuna',
            sourceId: String(adzunaJob.id),
            title: cleanTitle,
            company: adzunaJob.company.display_name,
            location: adzunaJob.location.display_name,
            isRemote: strIncludes(adzunaJob.description, 'remote') || strIncludes(adzunaJob.title, 'remote'),
            isIndia: strIncludes(adzunaJob.location.display_name, 'india'),
            salary_min: adzunaJob.salary_min,
            salary_max: adzunaJob.salary_max,
            salary_currency: 'GBP', // Adzuna defaults (often GBP if untargeted, but we filter by country in search)
            description: cleanDescription,
            requirements: [], // API doesn't provide discrete skills
            apply_url: adzunaJob.redirect_url,
            posted_at: adzunaJob.created,
            experience_level: 'Mid', // Inferred
            job_type: adzunaJob.contract_type === 'contract' ? 'Contract' : 'Full-time',
            country: adzunaJob.location?.area?.[0] || 'Unknown'
        };
    }
}

function strIncludes(str: string, term: string): boolean {
    return (str || '').toLowerCase().includes(term);
}


export const adzunaService = new AdzunaService();
