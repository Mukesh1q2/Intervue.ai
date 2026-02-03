'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { JobFilters } from './components/JobFilters';
import { JobSearch } from './components/JobSearch';
import { JobCard } from './components/JobCard';
import { LocationPicker } from './components/LocationPicker'; // [NEW]
import { JobListing } from '@/lib/types';
import { useJobMatching } from './hooks/useJobMatching';
import { Loader2, Briefcase, Search, Sparkles, MapPin, Globe, DollarSign, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useJobStore } from '@/lib/store/job';
import { AISpark } from '@/components/ui/ai-spark';
import { Skeleton } from "@/components/ui/skeleton";

// ... (existing imports, but need to make sure AISpark is imported)

export default function JobsPage() {
    const router = useRouter();
    const { savedJobs } = useJobStore(); // Only use for saved jobs check
    const [storeJobs, setStoreJobs] = useState<JobListing[]>([]);
    const [storeLoading, setStoreLoading] = useState(true);

    const fetchJobs = useCallback(async () => {
        try {
            setStoreLoading(true);
            const res = await fetch('/api/jobs');
            const data = await res.json();
            if (data.success) {
                setStoreJobs(data.data);
            }
        } catch (err) {
            console.error('Failed to fetch jobs', err);
        } finally {
            setStoreLoading(false);
        }
    }, []);
    const [queryParams, setQueryParams] = useState({
        q: '',
        location: '',
        remote: false,
        level: [] as string[],
        sortBy: 'relevance'
    });
    const [showFilters, setShowFilters] = useState(false);
    const [visibleCount, setVisibleCount] = useState(20);

    // Initial fetch
    useEffect(() => {
        fetchJobs();
    }, [fetchJobs]);

    // Infinite Scroll Observer logic moved down active jobs declaration

    // Reset visible count when filters change
    useEffect(() => {
        setVisibleCount(20);
    }, [queryParams]); // Reset scroll when filter changes

    const [showLocationPicker, setShowLocationPicker] = useState(false);

    // Derived state for filtering
    const rawJobs = storeJobs;
    const matchedWithScores = useJobMatching(rawJobs);

    // Filter jobs
    const matchedJobs = matchedWithScores.filter(job => {
        const matchesQuery = !queryParams.q ||
            job.title.toLowerCase().includes(queryParams.q.toLowerCase()) ||
            job.company.toLowerCase().includes(queryParams.q.toLowerCase());
        const matchesLocation = !queryParams.location || job.location.toLowerCase().includes(queryParams.location.toLowerCase());
        const matchesRemote = !queryParams.remote || job.isRemote;
        const matchesLevel = queryParams.level.length === 0 || (!!job.experience_level && queryParams.level.includes(job.experience_level));

        return matchesQuery && matchesLocation && matchesRemote && matchesLevel;
    });

    const loading = storeLoading;

    // Sort jobs
    const jobs = [...matchedJobs].sort((a, b) => {
        if (queryParams.sortBy === 'date') {
            return new Date(b.posted_at).getTime() - new Date(a.posted_at).getTime();
        }
        if (queryParams.sortBy === 'salary') {
            const getSalary = (j: JobListing) => {
                return j.salary_max || j.salary_min || 0;
            };
            return getSalary(b) - getSalary(a);
        }
        return 0; // relevance is default (already sorted by matching)
    });

    // Infinite Scroll Observer (Moved here to access 'jobs')
    const loadMoreRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            const target = entries[0];
            if (target.isIntersecting && jobs.length > visibleCount) {
                // Determine how many to add
                setVisibleCount(prev => Math.min(prev + 20, jobs.length));
            }
        }, {
            root: null,
            rootMargin: '100px', // Pre-load before hitting bottom
            threshold: 0.1
        });

        if (loadMoreRef.current) {
            observer.observe(loadMoreRef.current);
        }

        return () => {
            if (loadMoreRef.current) observer.unobserve(loadMoreRef.current);
        };
    }, [jobs.length, visibleCount]);

    const displayedJobs = jobs.slice(0, visibleCount);

    const handleFilterChange = useCallback((newFilters: any) => {
        setQueryParams(prev => ({
            ...prev,
            location: newFilters.location,
            remote: newFilters.isRemote,
            level: newFilters.experienceLevel
        }));
    }, []);

    const QUICK_FILTERS = [
        { label: 'Remote', icon: Globe, value: { remote: true } },
        { label: 'London', icon: MapPin, value: { location: 'London' } },
        { label: 'Frontend', icon: Briefcase, value: { q: 'Frontend' } },
        { label: '$100k+', icon: DollarSign, value: { q: '$100k' } },
    ];

    const applyQuickFilter = (value: any) => {
        setQueryParams(prev => ({ ...prev, ...value }));
    };

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            <Header />

            {/* VISIONARY HERO SECTION */}
            <section className="relative pt-20 pb-12 px-6 overflow-hidden">
                {/* Background Decor */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-primary-900/10 via-background to-background -z-10 dark:from-indigo-900/20 dark:via-black dark:to-black" />
                <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse" />

                {/* AI Sparks */}
                <AISpark className="top-20 left-[20%] bg-blue-400 w-1.5 h-1.5" delay={0.3} />
                <AISpark className="top-32 right-[20%] bg-purple-400 w-2 h-2" delay={1.5} />
                <AISpark className="bottom-10 left-[30%] bg-indigo-400 w-1 h-1 blur-[1px]" delay={2.2} />

                <div className="max-w-4xl mx-auto text-center space-y-8 relative z-10">

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-6xl font-bold text-foreground tracking-tight"
                    >
                        Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-fuchsia-600 dark:from-indigo-400 dark:to-fuchsia-400">Next Break.</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg text-muted-foreground max-w-2xl mx-auto"
                    >
                        Stop scrolling endlessly. Our AI matches your resume to the perfect roles in real-time.
                    </motion.p>

                    {/* Integrated Search Bar */}
                    <div className="relative max-w-2xl mx-auto z-20"> {/* Increased Z-index for picker */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <JobSearch
                                value={queryParams.q}
                                onSearch={(q) => setQueryParams(prev => ({ ...prev, q }))}
                            />
                        </motion.div>

                        {/* Quick Filters - Positioned below search */}
                        <div className="flex flex-wrap gap-2 justify-center mt-6">
                            {/* Location Picker Button */}
                            <div className="relative">
                                <div className={`flex items-center gap-1 pl-4 pr-2 py-2 rounded-full transition-all text-sm font-medium border
                                         ${queryParams.location
                                        ? 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/40'
                                        : 'bg-secondary/50 hover:bg-secondary border-border hover:border-primary/50 text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    <button
                                        onClick={() => setShowLocationPicker(!showLocationPicker)}
                                        className="flex items-center gap-2"
                                    >
                                        {queryParams.location ? (
                                            <MapPin className="w-4 h-4 text-white/80" />
                                        ) : (
                                            <MapPin className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                                        )}
                                        <span>{queryParams.location || 'Location'}</span>
                                    </button>

                                    {queryParams.location && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                applyQuickFilter({ location: '' });
                                            }}
                                            className="ml-1 p-0.5 hover:bg-white/20 rounded-full transition-colors"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M18 6 6 18" />
                                                <path d="m6 6 12 12" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                                <LocationPicker
                                    isOpen={showLocationPicker}
                                    onClose={() => setShowLocationPicker(false)}
                                    currentLocation={queryParams.location}
                                    onSelect={(loc) => {
                                        // Toggle: If selecting same location, clear it
                                        applyQuickFilter({ location: loc === queryParams.location ? '' : loc });
                                        // Picker closes automatically
                                    }}
                                />
                            </div>

                            {/* Standard Quick Filters */}
                            {[
                                { label: 'Remote', icon: Globe, value: { remote: true }, key: 'remote' },
                                { label: 'Frontend', icon: Briefcase, value: { q: 'Frontend' }, key: 'q' },
                                { label: '$100k+', icon: DollarSign, value: { q: '$100k' }, key: 'q' },
                            ].map((filter) => {
                                // Check if active
                                const isActive =
                                    (filter.key === 'remote' && queryParams.remote === true) ||
                                    (filter.key === 'q' && queryParams.q.includes(filter.value.q as string));

                                return (
                                    <button
                                        key={filter.label}
                                        onClick={() => {
                                            // Toggle Logic
                                            let newValue: any = { ...filter.value };
                                            if (filter.key === 'remote' && isActive) newValue = { remote: false };
                                            if (filter.key === 'q' && isActive) newValue = { q: '' }; // Or remove specifically? For now clear q.

                                            // Specific handling for 'Frontend' vs existing query? 
                                            // User asked to toggle. If I typed 'Backend', clicking Frontend replaces it. 
                                            // Clicking 'Frontend' again should clear it.

                                            applyQuickFilter(newValue);
                                        }}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-medium border
                                             ${isActive
                                                ? 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/40'
                                                : 'bg-secondary/50 hover:bg-secondary border-border hover:border-primary/50 text-muted-foreground hover:text-foreground'
                                            }`}
                                    >
                                        {isActive ? (
                                            <Check className="w-4 h-4 text-white" />
                                        ) : (
                                            <filter.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                                        )}
                                        {filter.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>


            <main className="max-w-7xl mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

                    {/* Sidebar Filters */}
                    <aside className={`lg:col-span-1 space-y-6 sticky top-24 h-fit ${showFilters ? 'block' : 'hidden lg:block'}`}>
                        <JobFilters
                            filters={{
                                location: queryParams.location,
                                isRemote: queryParams.remote,
                                experienceLevel: queryParams.level
                            }}
                            onFilterChange={handleFilterChange}
                        />

                        {/* Promo Card */}
                        <div className="p-5 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 border border-indigo-200 dark:border-indigo-500/30 rounded-xl relative overflow-hidden group">
                            <div className="absolute inset-0 bg-indigo-500/5 group-hover:bg-indigo-500/10 transition-colors" />
                            <h3 className="font-semibold text-indigo-900 dark:text-white mb-2 relative z-10">Resume Not Ready?</h3>
                            <p className="text-sm text-indigo-700 dark:text-slate-300 mb-4 relative z-10">
                                Optimize your resume for specific roles to boost your match score.
                            </p>
                            <button
                                onClick={() => router.push('/dashboard/resume')}
                                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors relative z-10 shadow-lg shadow-indigo-900/20"
                            >
                                Edit Resume
                            </button>
                        </div>
                    </aside>

                    {/* Main Content: Job Feed */}
                    <div className="lg:col-span-3 space-y-6">

                        {/* Results Count / Context */}
                        <div className="flex items-center justify-between text-sm text-slate-500 px-1">
                            <span>Showing {jobs.length} relevant opportunities</span>
                            <div className="flex items-center gap-2">
                                <Sparkles className="w-3 h-3 text-indigo-400" />
                                <select
                                    className="bg-transparent text-muted-foreground text-sm focus:outline-none cursor-pointer hover:text-primary transition-colors"
                                    value={queryParams.sortBy}
                                    onChange={(e) => setQueryParams(prev => ({ ...prev, sortBy: e.target.value as any }))}
                                >
                                    <option value="relevance" className="bg-background text-foreground">Sorted by Relevance</option>
                                    <option value="date" className="bg-background text-foreground">Sorted by Date</option>
                                    <option value="salary" className="bg-background text-foreground">Sorted by Salary</option>
                                </select>
                            </div>
                        </div>

                        {loading && rawJobs.length === 0 ? (
                            <div className="grid gap-4">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="p-5 rounded-xl border border-border/50 bg-card/50 space-y-3">
                                        <div className="flex justify-between">
                                            <div className="space-y-2">
                                                <Skeleton className="h-6 w-48" />
                                                <Skeleton className="h-4 w-32" />
                                            </div>
                                            <Skeleton className="h-10 w-10 rounded-full" />
                                        </div>
                                        <div className="flex gap-2">
                                            <Skeleton className="h-4 w-20" />
                                            <Skeleton className="h-4 w-20" />
                                            <Skeleton className="h-4 w-20" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : jobs.length > 0 ? (
                            <>
                                <div className="grid gap-4">
                                    <AnimatePresence mode="popLayout">
                                        {displayedJobs.map((job, idx) => (
                                            <motion.div
                                                key={job.id}
                                                layout
                                                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                transition={{ delay: idx * 0.05, duration: 0.2 }}
                                            >
                                                <JobCard
                                                    job={job}
                                                    onClick={() => router.push(`/dashboard/jobs/${job.id}`)}
                                                />
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>

                                {/* Pagination / Infinite Scroll */}
                                <div ref={loadMoreRef} className="h-20 flex justify-center items-center">
                                    {visibleCount < jobs.length ? (
                                        <div className="flex flex-col items-center gap-2">
                                            <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                                            <span className="text-xs text-slate-500">Loading more opportunities...</span>
                                        </div>
                                    ) : jobs.length > 0 ? (
                                        <span className="text-xs text-slate-600">You've viewed all {jobs.length} jobs</span>
                                    ) : null}
                                </div>
                            </>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-center py-32 bg-secondary/30 rounded-2xl border border-border/50 border-dashed"
                            >
                                <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Search className="w-8 h-8 text-muted-foreground" />
                                </div>
                                <h3 className="text-xl font-medium text-foreground mb-2">No jobs found</h3>
                                <p className="text-muted-foreground max-w-sm mx-auto">
                                    Try adjusting your search filters or checking back later. We're actively indexing new roles.
                                </p>
                            </motion.div>
                        )}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
