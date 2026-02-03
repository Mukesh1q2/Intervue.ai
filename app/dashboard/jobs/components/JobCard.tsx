'use client';

import { JobListing, JobMatchScore } from '@/lib/types';
import { useJobStore } from '@/lib/store/job';
import { MapPin, Building2, Clock, Globe, ArrowRight, Zap, Bookmark } from 'lucide-react';
import Link from 'next/link';
import { MouseEvent } from 'react';

import { toast } from 'sonner';

interface JobCardProps {
    job: JobListing & { matchScore?: JobMatchScore };
    onClick?: () => void;
}

export function JobCard({ job, onClick }: JobCardProps) {
    const score = job.matchScore?.overall || 0;
    const { isJobSaved, toggleSaveJob, hasApplied } = useJobStore();
    const isSaved = isJobSaved(job.id);
    const isApplied = hasApplied(job.id);

    const handleSave = (e: MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        toggleSaveJob(job);

        if (!isSaved) {
            toast.success("Job Saved", {
                description: "This job has been added to your saved list."
            });
        } else {
            toast.info("Job Removed", {
                description: "This job has been removed from your saved list."
            });
        }
    };

    return (
        <div
            onClick={onClick}
            className="group relative bg-card hover:bg-muted/50 border border-border hover:border-primary/50 rounded-xl p-5 transition-all duration-300 cursor-pointer overflow-hidden shadow-sm hover:shadow-md"
        >
            {/* Hover Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                        {job.title}
                    </h3>
                    <div className="flex items-center gap-2 text-muted-foreground text-sm mt-1">
                        <Building2 className="w-4 h-4" />
                        <span>{job.company}</span>
                    </div>
                </div>

                <div className="flex items-start gap-3">
                    {/* Applied Badge */}
                    {isApplied && (
                        <div className="flex items-center gap-1 px-2.5 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-green-600 dark:text-green-400">
                            <span className="text-xs font-medium">Applied</span>
                        </div>
                    )}

                    {/* Match Score Badge */}
                    {!isApplied && score > 0 && (
                        <div
                            title="AI Match Score based on your skills and experience"
                            className={`flex items-center gap-1.5 px-2.5 py-1 border rounded-full ${score >= 80 ? 'bg-green-500/10 border-green-500/20 text-green-600 dark:text-green-400' :
                                score >= 60 ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600 dark:text-yellow-400' :
                                    'bg-muted border-border text-muted-foreground'
                                }`}>
                            <Zap className={`w-3.5 h-3.5 ${score >= 80 ? 'fill-green-600 dark:fill-green-400' : score >= 60 ? 'fill-yellow-600 dark:fill-yellow-400' : 'fill-muted-foreground'}`} />
                            <span className="text-xs font-medium">{score}% Match</span>
                        </div>
                    )}

                    {/* Save Button */}
                    <button
                        onClick={handleSave}
                        className={`p-1.5 rounded-lg transition-colors border ${isSaved
                            ? 'bg-primary/10 border-primary/20 text-primary'
                            : 'bg-muted border-border text-muted-foreground hover:text-foreground hover:border-primary/30'
                            }`}
                        title={isSaved ? "Unsave Job" : "Save Job"}
                    >
                        <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-primary' : ''}`} />
                    </button>
                </div>
            </div>

            <div className="flex flex-wrap gap-y-2 gap-x-4 mb-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    <span>{job.location}</span>
                </div>
                {job.isRemote && (
                    <div className="flex items-center gap-1.5">
                        <Globe className="w-4 h-4" />
                        <span>Remote</span>
                    </div>
                )}
                <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    <span>{new Date(job.posted_at).toLocaleDateString()}</span>
                </div>
                {job.salary_min ? (
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-muted rounded text-xs text-foreground font-medium">
                        <span>{job.salary_currency || '$'} {(job.salary_min / 1000).toFixed(0)}k - {job.salary_max ? (job.salary_max / 1000).toFixed(0) + 'k' : '+'}</span>
                    </div>
                ) : (
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-muted/50 border border-border rounded text-xs text-muted-foreground">
                        <span>Salary not disclosed</span>
                    </div>
                )}
            </div>

            {/* Skills */}
            <div className="flex flex-wrap gap-2 mb-4">
                {job.requirements.slice(0, 4).map((skill, i) => (
                    <span key={i} className="px-2 py-1 bg-muted/50 border border-border rounded-md text-xs text-muted-foreground">
                        {skill}
                    </span>
                ))}
                {job.requirements.length > 4 && (
                    <span className="px-2 py-1 text-xs text-muted-foreground">+{job.requirements.length - 4} more</span>
                )}
            </div>

            <div className="flex justify-between items-center border-t border-border pt-4 mt-2">
                <span className="text-xs text-muted-foreground capitalize">
                    {job.source} • {job.job_type} • {job.experience_level}
                </span>

                <Link
                    href={`/dashboard/jobs/${job.id}`}
                    className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                >
                    View Details <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
        </div>
    );
}
