'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DOMPurify from 'isomorphic-dompurify';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { JobListing } from '@/lib/types';
import { useSingleJobMatch } from '../hooks/useJobMatching';
import { ApplyModal } from '../components/ApplyModal';
import { useJobStore } from '@/lib/store/job';
import { ArrowLeft, Building2, MapPin, CheckCircle2, AlertTriangle, ExternalLink, Bookmark, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { AISpark, AIGlow } from '@/components/ui/ai-spark';
import { SkillRadar } from '@/components/dashboard/SkillRadar';


export default function JobDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [job, setJob] = useState<JobListing | null>(null);
    const [loading, setLoading] = useState(true);
    const [showApplyModal, setShowApplyModal] = useState(false);
    const { isJobSaved, toggleSaveJob } = useJobStore();

    const matchScore = useSingleJobMatch(job); // Calculate match

    useEffect(() => {
        // In a real app, use SWR or React Query
        const fetchJob = async () => {
            try {
                setLoading(true);
                const res = await fetch(`/api/jobs/${params.id}`);
                const data = await res.json();

                if (data.success && data.data) {
                    setJob(data.data);
                } else {
                    console.error('Job not found or error:', data.error);
                    setJob(null);
                }
            } catch (err) {
                console.error('Failed to fetch job:', err);
                setJob(null);
            } finally {
                setLoading(false);
            }
        };

        if (params.id) {
            fetchJob();
        }
    }, [params.id]);

    if (loading) {
        return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Loading...</div>;
    }

    if (!job) {
        return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Job not found</div>;
    }

    const score = matchScore?.overall || 0;

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            <Header />

            <motion.div
                className="border-b border-border bg-background/80 backdrop-blur-md"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className="max-w-5xl mx-auto px-4 py-4">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
                    >
                        <ArrowLeft className="w-4 h-4" /> Back to Jobs
                    </button>
                </div>
            </motion.div>

            <main className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Main Content */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-4"
                    >
                        <h1 className="text-3xl font-bold text-foreground">{job.title}</h1>
                        <div className="flex flex-wrap gap-4 text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-primary" />
                                <span className="text-lg">{job.company}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <MapPin className="w-5 h-5 text-muted-foreground" />
                                <span className="text-lg">{job.location}</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-y border-border">
                        <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Experience</p>
                            <p className="font-medium text-foreground">{job.experience_level}</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Type</p>
                            <p className="font-medium text-foreground">{job.job_type}</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Salary</p>
                            <p className="font-medium text-foreground">
                                {job.salary_min ? (
                                    <span>{job.salary_currency || '$'} {(job.salary_min / 1000).toFixed(0)}k - {job.salary_max ? (job.salary_max / 1000).toFixed(0) + 'k' : '+'}</span>
                                ) : (
                                    <span className="text-muted-foreground font-normal">Not Disclosed</span>
                                )}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Posted</p>
                            <p className="font-medium text-foreground">{new Date(job.posted_at).toLocaleDateString()}</p>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold text-foreground">About the Role</h2>
                        <div className="prose prose-invert prose-slate max-w-none text-muted-foreground">
                            <div
                                className="description-content"
                                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(job.description) }}
                            />
                            {Array.isArray(job.requirements) && job.requirements.length > 0 && (
                                <>
                                    <h3 className="text-lg font-medium text-foreground mt-6 mb-3">Key Requirements</h3>
                                    <ul className="list-disc pl-5 space-y-2">
                                        {job.requirements.slice(0, 5).map((req, i) => (
                                            <li key={i}>{req}</li>
                                        ))}
                                    </ul>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Sidebar: Match Analysis */}
                <div className="space-y-6">
                    {/* Match Score Card */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-card border border-border rounded-xl p-6 sticky top-24"
                    >
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-semibold text-foreground">
                                AI Match Analysis
                                <AISpark className="inline-block ml-1 bg-yellow-400 w-1.5 h-1.5" />
                            </h3>
                            <div className="group relative">
                                <span className="text-muted-foreground cursor-help hover:text-foreground transition-colors">?</span>
                                <div className="absolute right-0 top-6 w-64 bg-popover text-popover-foreground text-xs p-3 rounded-lg shadow-xl border border-border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                                    <strong className="block text-foreground mb-1">Score Breakdown:</strong>
                                    <ul className="space-y-1 ml-1 px-1">
                                        <li>• Skills Match: 40%</li>
                                        <li>• Experience: 30%</li>
                                        <li>• Location/Industry: 30%</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <div className="mb-6">
                            <div className="flex justify-between items-end mb-2">
                                <span className="text-muted-foreground">Match Score</span>
                                <span className={`text-2xl font-bold ${score >= 80 ? 'text-green-400' :
                                    score >= 60 ? 'text-yellow-400' :
                                        score >= 30 ? 'text-orange-400' : 'text-red-400'
                                    }`}>{score}%</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                                <div
                                    className={`h-2 rounded-full ${score >= 80 ? 'bg-green-500' :
                                        score >= 60 ? 'bg-yellow-500' :
                                            score >= 30 ? 'bg-orange-500' : 'bg-red-500'
                                        }`}
                                    style={{ width: `${score}%` }}
                                />
                            </div>
                            <p className="text-xs text-muted-foreground mt-2 text-right">
                                {score >= 80 ? 'Excellent fit' : score >= 60 ? 'Good match' : 'Low match'}
                            </p>

                            {/* Visionary Feature: Skill Radar */}
                            <div className="mt-4 -mb-4">
                                <SkillRadar
                                    jobSkills={matchScore ? [...matchScore.matchingSkills, ...matchScore.missingSkills] : []}
                                    userSkills={matchScore ? matchScore.matchingSkills : []}
                                />
                            </div>
                        </div>

                        {matchScore && (
                            <div className="space-y-3 mb-6">
                                {/* Matching Skills */}
                                {matchScore.matchingSkills.slice(0, 3).map(skill => (
                                    <div key={skill} className="flex items-start gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 min-w-[1rem]" />
                                        <span className="text-sm text-muted-foreground capitalize">
                                            {skill.toLowerCase()}
                                        </span>
                                    </div>
                                ))}

                                {/* Missing Skills */}
                                {matchScore.missingSkills.slice(0, 2).map(skill => (
                                    <div key={skill} className="flex items-start gap-2">
                                        <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5 min-w-[1rem]" />
                                        <span className="text-sm text-muted-foreground">
                                            Missing: <span className="capitalize">{skill.toLowerCase()}</span>
                                        </span>
                                    </div>
                                ))}
                                {matchScore.missingSkills.length === 0 && (
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                                        <span className="text-sm text-muted-foreground">Great skill alignment!</span>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="space-y-3">
                            <div className="group relative">
                                <AIGlow>
                                    <button
                                        onClick={() => setShowApplyModal(true)}
                                        className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 relative overflow-hidden"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-1000" />
                                        <Sparkles className="w-4 h-4 fill-current" />
                                        Assisted Apply
                                    </button>
                                </AIGlow>
                                {/* Tooltip */}
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-popover text-popover-foreground text-xs p-3 rounded-lg shadow-xl border border-border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 text-center">
                                    <p className="font-semibold text-foreground mb-1">Let AI do the heavy lifting</p>
                                    <p>Automatically generates a tailored resume & cover letter highlighting your relevant experience.</p>
                                </div>
                            </div>

                            <a
                                href={job.apply_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block w-full py-3 bg-muted hover:bg-muted/80 text-foreground text-center font-medium rounded-lg transition-colors flex items-center justify-center gap-2 border border-border"
                            >
                                Apply on Company Site <ExternalLink className="w-4 h-4" />
                            </a>

                            {/* Save Button */}
                            <button
                                onClick={() => toggleSaveJob(job)}
                                className={`w-full py-3 font-medium rounded-lg transition-colors flex items-center justify-center gap-2 border ${isJobSaved(job.id)
                                    ? 'bg-primary/10 border-primary/50 text-primary'
                                    : 'bg-transparent border-border text-muted-foreground hover:border-foreground hover:text-foreground'
                                    }`}
                            >
                                <Bookmark className={`w-4 h-4 ${isJobSaved(job.id) ? 'fill-primary' : ''}`} />
                                {isJobSaved(job.id) ? 'Job Saved' : 'Save for Later'}
                            </button>
                        </div>
                    </motion.div>
                </div>

                {/* Apply Modal */}
                <ApplyModal
                    job={job}
                    isOpen={showApplyModal}
                    onClose={() => setShowApplyModal(false)}
                />

            </main>
            <Footer />
        </div>
    );
}
