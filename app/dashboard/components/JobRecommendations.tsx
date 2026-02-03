'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Briefcase, ArrowRight, MapPin, DollarSign, Sparkles } from 'lucide-react';
import { JobListing } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export function JobRecommendations() {
    const [jobs, setJobs] = useState<JobListing[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                // Fetch recommended jobs (simulated by generic search for now)
                const res = await fetch('/api/jobs?sort=relevance&limit=4');
                const data = await res.json();
                if (data.success) {
                    setJobs(data.data.slice(0, 4));
                }
            } catch (error) {
                console.error('Failed to fetch recommendations', error);
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, []);

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-20" />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                    {[1, 2].map(i => (
                        <Skeleton key={i} className="h-32 w-full rounded-xl" />
                    ))}
                </div>
            </div>
        );
    }

    if (jobs.length === 0) return null;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-primary" />
                    <h2 className="text-lg font-semibold text-foreground">Recommended for You</h2>
                </div>
                <Link href="/jobs" className="text-sm text-primary hover:underline flex items-center gap-1">
                    View All <ArrowRight className="w-4 h-4" />
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobs.map((job, idx) => (
                    <motion.div
                        key={job.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="group relative p-4 rounded-xl bg-card/50 hover:bg-card border border-border/50 hover:border-primary/30 transition-all duration-300"
                    >
                        <Link href={`/jobs/${job.id}`} className="block">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h3 className="font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">
                                        {job.title}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">{job.company}</p>
                                </div>
                                {job.isRemote && (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-medium">
                                        Remote
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-4 text-xs text-muted-foreground mt-3">
                                <div className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    {job.location}
                                </div>
                                {job.salary_min && (
                                    <div className="flex items-center gap-1">
                                        <DollarSign className="w-3 h-3" />
                                        {job.salary_min.toLocaleString()}
                                    </div>
                                )}
                            </div>

                            {/* Match Score Badge */}
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20">
                                    <Sparkles className="w-3 h-3" />
                                    98% Match
                                </div>
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
