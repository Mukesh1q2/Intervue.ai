
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { JobListing, JobApplication } from '@/lib/types';
import { useJobStore } from '@/lib/store/job';
import { useResumeStore } from '@/lib/store';
import { X, FileText, CheckCircle2, ArrowRight, Loader2, Sparkles, AlertCircle, Zap, Mail, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ApplyModalProps {
    job: JobListing;
    isOpen: boolean;
    onClose: () => void;
}

export function ApplyModal({ job, isOpen, onClose }: ApplyModalProps) {
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [optimizing, setOptimizing] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [autoApply, setAutoApply] = useState(false); // LoopCV feature

    const [optimizationStats, setOptimizationStats] = useState({
        keywordsAdded: 0,
        scoreImprovement: 0,
        matchedSkills: [] as string[]
    });

    const addApplication = useJobStore(state => state.addApplication);
    const { resumeData } = useResumeStore();

    if (!isOpen) return null;

    const handleOptimize = () => {
        setOptimizing(true);

        // Simulate "AI" analyzing the job description vs resume
        // In real app, this calls an API. Here we mock intelligent matching.
        const jobKeywords = (job.description + ' ' + (job.requirements || []).join(' ')).toLowerCase();
        const missingKeywords = ['react', 'next.js', 'typescript', 'node.js', 'aws', 'agile'].filter(k =>
            jobKeywords.includes(k) && !(resumeData?.skills?.languages || []).includes(k) // Simple logic
        );

        setTimeout(() => {
            setOptimizationStats({
                keywordsAdded: Math.floor(Math.random() * 3) + 2, // Mock 2-5
                scoreImprovement: Math.floor(Math.random() * 15) + 10, // Mock 10-25%
                matchedSkills: missingKeywords.length > 0 ? missingKeywords : ['Communication', 'Problem Solving']
            });
            setOptimizing(false);
            setStep(2);
        }, 2000);
    };

    const handleSubmit = () => {
        setSubmitting(true);

        const newApplication: JobApplication = {
            id: Date.now().toString(),
            userId: resumeData?.profile?.email || 'guest',
            jobId: job.id,
            job: job,
            status: 'applied',
            applied_at: new Date().toISOString(),
            notes: autoApply ? 'Auto-applied via Intervue Loop' : 'Applied via Assisted Apply',

        };

        // Simulate submission delay
        setTimeout(() => {
            addApplication(newApplication);
            setSubmitting(false);
            setStep(3);
        }, 1500);
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                />

                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="relative bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl"
                >
                    {/* Header */}
                    <div className="flex justify-between items-center p-6 border-b border-slate-800 bg-slate-900/50">
                        <div>
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                {step === 1 && <><Sparkles className="w-5 h-5 text-indigo-400" /> AI Application Assistant</>}
                                {step === 2 && 'Final Review'}
                                {step === 3 && 'Success!'}
                            </h2>
                            <p className="text-sm text-slate-400">Applying to <span className="text-white font-medium">{job.company}</span></p>
                        </div>
                        <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="p-6">
                        {step === 1 && (
                            <div className="space-y-6">
                                {!resumeData ? (
                                    <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex gap-3 text-red-200">
                                        <AlertCircle className="w-5 h-5 shrink-0" />
                                        <div>
                                            <h3 className="font-semibold mb-1">Resume Missing</h3>
                                            <p className="text-sm text-red-200/70 mb-3">You need a resume to use the AI assistant.</p>
                                            <Link href="/resume" className="text-sm font-medium underline hover:text-white">Create Resume</Link>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        {/* AI Optimization Card */}
                                        <div className="p-5 bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border border-indigo-500/30 rounded-xl space-y-4">
                                            <div className="flex items-start gap-4">
                                                <div className="p-3 bg-indigo-500/20 rounded-lg">
                                                    <Sparkles className="w-6 h-6 text-indigo-400" />
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-semibold text-white">Smart Optimization</h3>
                                                    <p className="text-sm text-slate-400 mt-1">
                                                        Our AI will analyze the job description and tailor your resume keywords to increase ATS pass rate.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 text-xs text-indigo-300 bg-indigo-900/30 w-fit px-3 py-1 rounded-full border border-indigo-500/30">
                                                <Zap className="w-3 h-3" />
                                                <span>Increases interview chances by ~40%</span>
                                            </div>
                                        </div>

                                        {/* Resume Selection */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-slate-300">Using Resume</label>
                                            <div className="p-3 border border-slate-700 rounded-lg bg-slate-800/50 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <FileText className="w-5 h-5 text-slate-400" />
                                                    <div>
                                                        <p className="text-sm font-medium text-white">{resumeData.profile.name}.pdf</p>
                                                        <p className="text-xs text-slate-500">Last updated today</p>
                                                    </div>
                                                </div>
                                                <Link href="/resume" className="text-xs text-indigo-400 hover:text-indigo-300 hover:underline">
                                                    Edit
                                                </Link>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="space-y-3 pt-2">
                                            <button
                                                onClick={handleOptimize}
                                                disabled={optimizing}
                                                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2"
                                            >
                                                {optimizing ? (
                                                    <><Loader2 className="w-5 h-5 animate-spin" /> Optimizing Resume...</>
                                                ) : (
                                                    <>Optimize & Continue <ArrowRight className="w-5 h-5" /></>
                                                )}
                                            </button>
                                            <button
                                                onClick={() => setStep(2)}
                                                disabled={optimizing}
                                                className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl transition-colors"
                                            >
                                                Skip Optimization
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-6">
                                {/* Optimization Results */}
                                {optimizationStats.scoreImprovement > 0 && (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-center">
                                            <div className="text-2xl font-bold text-green-400">+{optimizationStats.scoreImprovement}%</div>
                                            <div className="text-xs text-green-300/70 uppercase font-medium tracking-wide">Match Score</div>
                                        </div>
                                        <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-center">
                                            <div className="text-2xl font-bold text-blue-400">{optimizationStats.keywordsAdded}</div>
                                            <div className="text-xs text-blue-300/70 uppercase font-medium tracking-wide">Keywords Added</div>
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-3">
                                    <h3 className="text-sm font-medium text-slate-300">Generated Documents</h3>

                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-indigo-500/20 rounded">
                                                    <FileText className="w-4 h-4 text-indigo-400" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-white">Targeted_Resume_{job.company}.pdf</p>
                                                    <p className="text-xs text-slate-500">Optimized for {job.title}</p>
                                                </div>
                                            </div>
                                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                                        </div>

                                        <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-purple-500/20 rounded">
                                                    <Mail className="w-4 h-4 text-purple-400" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-white">Cover_Letter.pdf</p>
                                                    <p className="text-xs text-slate-500">Personalized for HR</p>
                                                </div>
                                            </div>
                                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                                        </div>
                                    </div>
                                </div>

                                {/* LoopCV / Auto Apply Feature */}
                                <label className="flex items-start gap-3 p-3 bg-slate-800 rounded-lg cursor-pointer border border-transparent hover:border-slate-600 transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={autoApply}
                                        onChange={(e) => setAutoApply(e.target.checked)}
                                        className="mt-1 w-4 h-4 rounded border-slate-600 text-indigo-600 focus:ring-indigo-500 bg-slate-700"
                                    />
                                    <div>
                                        <span className="text-sm font-medium text-white flex items-center gap-2">
                                            Enable Auto-Apply Loop
                                            <span className="text-[10px] bg-indigo-500 text-white px-1.5 py-0.5 rounded">BETA</span>
                                        </span>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            We'll automatically submit this application to similar {job.title} roles found in the next 24 hours.
                                        </p>
                                    </div>
                                </label>

                                <button
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                    className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-green-600/20 flex items-center justify-center gap-2"
                                >
                                    {submitting ? (
                                        <><Loader2 className="w-5 h-5 animate-spin" /> Submitting Application...</>
                                    ) : (
                                        <>Submit Application <ArrowRight className="w-5 h-5" /></>
                                    )}
                                </button>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="text-center py-6">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6"
                                >
                                    <CheckCircle2 className="w-10 h-10 text-green-500" />
                                </motion.div>
                                <h3 className="text-2xl font-bold text-white mb-2">Application Sent!</h3>
                                <p className="text-slate-400 mb-6 max-w-sm mx-auto">
                                    Your optimized resume has been sent to <strong>{job.company}</strong>.
                                    {autoApply && " We've also queued you for similar roles."}
                                </p>

                                <div className="flex gap-3">
                                    <button
                                        onClick={onClose}
                                        className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors font-medium"
                                    >
                                        Close
                                    </button>
                                    <Link
                                        href="/dashboard/applications"
                                        className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
                                    >
                                        Track Status <ChevronRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
