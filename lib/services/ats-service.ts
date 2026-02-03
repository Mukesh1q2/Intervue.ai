
import axios from 'axios';
import * as cheerio from 'cheerio';
import { JobListing, JobFilters } from '@/lib/types';
import { TARGET_COMPANIES, CompanyConfig } from '@/lib/data/companies';

// Helper to decode HTML entities if possibly double encoded
function decodeHTMLEntities(text: string) {
    if (!text) return '';
    const entities: Record<string, string> = {
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&#39;': "'",
        '&nbsp;': ' '
    };
    return text.replace(/&amp;|&lt;|&gt;|&quot;|&#39;|&nbsp;/g, (entity) => entities[entity]);
}

export class ATSAggregatorService {

    async fetchAllJobs(filters?: JobFilters): Promise<JobListing[]> {
        const promises = TARGET_COMPANIES.map(company => this.fetchCompanyJobs(company));
        const results = await Promise.allSettled(promises);

        const allJobs = results
            .filter(result => result.status === 'fulfilled')
            .map(result => (result as PromiseFulfilledResult<JobListing[]>).value)
            .flat();

        // Client-side filtering because these APIs don't support complex filters
        return this.filterJobs(allJobs, filters);
    }

    private async fetchCompanyJobs(company: CompanyConfig): Promise<JobListing[]> {
        try {
            if (company.ats === 'greenhouse') {
                return await this.fetchGreenhouseJobs(company);
            } else if (company.ats === 'lever') {
                return await this.fetchLeverJobs(company);
            }
            return [];
        } catch (error) {
            console.error(`Failed to fetch jobs for ${company.name}:`, error);
            return [];
        }
    }

    private async fetchGreenhouseJobs(company: CompanyConfig): Promise<JobListing[]> {
        // Greenhouse Boards API
        const url = `https://boards-api.greenhouse.io/v1/boards/${company.boardId}/jobs?content=true`;
        const { data } = await axios.get(url);

        return data.jobs.map((job: any) => {
            const { description, requirements } = this.parseHtmlContent(job.content);

            return {
                id: `gh_${job.id}`,
                source: 'ats',
                sourceId: String(job.id),
                title: job.title,
                company: company.name,
                location: this.normalizeLocation(job.location.name),
                country: this.detectCountry(job.location.name),
                isRemote: job.location.name.toLowerCase().includes('remote'),
                isIndia: this.isIndiaLocation(job.location.name),
                description: description,
                requirements: requirements,
                apply_url: job.absolute_url,
                posted_at: job.updated_at,
                experience_level: this.detectExperienceLevel(job.title),
                job_type: 'Full-time', // Default
                salary_currency: this.isIndiaLocation(job.location.name) ? '₹' : 'USD'
            };
        });
    }

    private async fetchLeverJobs(company: CompanyConfig): Promise<JobListing[]> {
        // Lever API
        const url = `https://api.lever.co/v0/postings/${company.boardId}?mode=json`;
        const { data } = await axios.get(url);

        return data.map((job: any) => {
            // Lever sometimes has 'lists' in the object which are structured requirements
            let requirements: string[] = [];
            let description = job.description || job.descriptionPlain;

            if (job.lists) {
                requirements = job.lists.map((l: any) => l.content).flat(); // simple extraction
            }

            // If no lists, try parsing description
            if (requirements.length === 0 && job.description) {
                const parsed = this.parseHtmlContent(job.description);
                requirements = parsed.requirements;
                description = parsed.description; // cleaned
            }

            return {
                id: `lever_${job.id}`,
                source: 'ats',
                sourceId: job.id,
                title: job.text,
                company: company.name,
                location: this.normalizeLocation(job.categories.location),
                country: this.detectCountry(job.categories.location),
                isRemote: job.categories.location.toLowerCase().includes('remote'),
                isIndia: this.isIndiaLocation(job.categories.location),
                description: description,
                requirements: requirements,
                apply_url: job.applyUrl,
                posted_at: new Date(job.createdAt).toISOString(),
                experience_level: job.categories.level || this.detectExperienceLevel(job.text),
                job_type: job.categories.commitment || 'Full-time',
                salary_currency: this.isIndiaLocation(job.categories.location) ? '₹' : 'USD'
            };
        });
    }

    private parseHtmlContent(html: string): { description: string, requirements: string[] } {
        if (!html) return { description: '', requirements: [] };

        // 0. Decode potential double-encoding (common in API JSON responses)
        const decoded = decodeHTMLEntities(html);

        const $ = cheerio.load(decoded);

        // Remove scripts, styles, and empty elements
        $('script, style, iframe, noscript').remove();

        const requirements: string[] = [];

        // Smart requirement extraction: Look for headers and immediate lists
        // Keywords: Requirements, localized strings, etc.
        const reqHeaders = $('h1, h2, h3, h4, h5, h6, strong, b').filter((_, el) => {
            const text = $(el).text().toLowerCase();
            return text.includes('requirement') || text.includes('qualification') || text.includes('what you bring') || text.includes('who you are');
        });

        reqHeaders.first().nextUntil('h1, h2, h3, h4, h5, h6').find('li').each((_, el) => {
            const text = $(el).text().trim();
            if (text.length > 5) requirements.push(text);
        });

        // Fallback: If no smart section found, grab all LIs but limit count
        if (requirements.length === 0) {
            $('li').each((_, el) => {
                const text = $(el).text().trim();
                if (text.length > 10) requirements.push(text);
            });
        }

        // 2. Deduplication Strategy
        // Iterate through headers to find duplicates (e.g., "About Stripe" appearing twice)
        const seenHeaders = new Set<string>();
        $('h1, h2, h3, h4, h5, h6, strong, b').each((_, el) => {
            const $el = $(el);
            const text = $el.text().trim().toLowerCase();

            // Skip short/generic headers if risky, but "about [company]" is usually safe to dedupe
            if (text.length < 3) return;

            if (seenHeaders.has(text)) {
                // Found a duplicate header!
                // Remove it and the content following it until the next header
                // Note: nextUntil works on siblings.
                $el.nextUntil('h1, h2, h3, h4, h5, h6, strong, b').remove();
                $el.remove();
            } else {
                seenHeaders.add(text);
            }
        });

        // Let's at least clean the description of class attributes to help Prose styling
        $('*').removeAttr('class').removeAttr('style').removeAttr('id');

        return {
            description: $.html(), // Cleaned HTML
            requirements: requirements // Return full list, handled by component specifically if needed
        };
    }

    private normalizeLocation(loc: string): string {
        if (!loc) return 'Unknown Location';
        let normalized = loc.trim();

        // Fix weird US county names (simplistic heuristic)
        if ((normalized.includes('County') || normalized.match(/, [A-Z]{2}$/)) && !normalized.toLowerCase().includes('usa') && !normalized.toLowerCase().includes('united states')) {
            return `${normalized}, USA`;
        }

        return normalized;
    }

    private detectCountry(loc: string): string {
        if (!loc) return 'Unknown';
        const lower = loc.toLowerCase();
        if (lower.includes('india') || lower.includes('bangalore') || lower.includes('bengaluru') || lower.includes('mumbai') || lower.includes('delhi') || lower.includes('hyderabad') || lower.includes('chennai') || lower.includes('pune') || lower.includes('noida') || lower.includes('gurgaon')) {
            return 'India';
        }
        if (lower.includes('united states') || lower.includes('usa') || lower.includes('us') || lower.includes('california') || lower.includes('new york') || lower.includes('texas') || lower.includes('washington')) {
            return 'United States';
        }
        if (lower.includes('singapore')) return 'Singapore';
        if (lower.includes('uk') || lower.includes('united kingdom') || lower.includes('london')) return 'United Kingdom';
        if (lower.includes('canada') || lower.includes('toronto') || lower.includes('vancouver')) return 'Canada';
        if (lower.includes('germany') || lower.includes('berlin')) return 'Germany';
        return 'Other';
    }

    private isIndiaLocation(loc: string): boolean {
        return this.detectCountry(loc) === 'India';
    }

    private detectExperienceLevel(title: string): 'Intern' | 'Junior' | 'Mid' | 'Senior' | 'Lead' | 'Executive' {
        const t = title.toLowerCase();
        if (t.includes('intern')) return 'Intern';
        if (t.includes('junior') || t.includes('associate')) return 'Junior';
        if (t.includes('senior') || t.includes('sr.')) return 'Senior';
        if (t.includes('lead') || t.includes('principal') || t.includes('staff')) return 'Lead';
        if (t.includes('head') || t.includes('vp') || t.includes('director') || t.includes('chief')) return 'Executive';
        return 'Mid';
    }

    private filterJobs(jobs: JobListing[], filters?: JobFilters): JobListing[] {
        if (!filters) return jobs;

        return jobs.filter(job => {
            // Text Search
            if (filters.query) {
                const q = filters.query.toLowerCase();
                const matchesTitle = job.title.toLowerCase().includes(q);
                const matchesCompany = job.company.toLowerCase().includes(q);
                const matchesReqs = job.requirements.some(r => r.toLowerCase().includes(q));

                if (!matchesTitle && !matchesCompany && !matchesReqs) return false;
            }

            // Location Filter (Variable Strictness)
            if (filters.location) {
                // Check if filter is a known country
                const filterCountry = this.detectCountry(filters.location);

                if (filterCountry !== 'Unknown' && filterCountry !== 'Other') {
                    // STRICT COUNTRY MATCH MODE
                    // If filtering for "India", job MUST be in India
                    if (job.country !== filterCountry) {
                        // Allow remote exception?
                        // If job.isRemote is true, we might allow it if it says "Remote - India" (which would be detected as India anyway)
                        // If it says "Remote - US", it is detected as US.
                        // So simple country equality is robust.
                        return false;
                    }
                } else {
                    // Fallback to substring match for cities (e.g. "San Francisco")
                    const filterLoc = filters.location.toLowerCase();
                    const jobLoc = job.location.toLowerCase();
                    if (!jobLoc.includes(filterLoc) && !filterLoc.includes(jobLoc)) {
                        return false;
                    }
                }
            }

            // Remote Filter
            if (filters.isRemote !== undefined && filters.isRemote !== null) {
                if (Boolean(job.isRemote) !== filters.isRemote) return false;
            }

            return true;
        });
    }
}

export const atsAggregator = new ATSAggregatorService();
