'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Layout,
    FileSearch,
    Target,
    CheckCircle2,
    AlertCircle,
    XCircle,
    Lightbulb,
    ChevronDown,
    ChevronUp,
    Sparkles,
    Copy,
    Check,
    ArrowRight
} from 'lucide-react';
import { useResumeStore } from '@/lib/store';
import { scoreResume } from '@/lib/services/resumeScorer';
import { matchJobDescription, JobMatchResult } from '@/lib/services/jobMatcher';
import { cn } from '@/lib/utils';
import { AISpark } from '@/components/ui/ai-spark';

// --- Shared Components ---

function CircularProgress({ score, size = 100, color }: { score: number; size?: number; color?: string }) {
    const radius = (size - 10) / 2;
    const circumference = 2 * Math.PI * radius;
    const progress = ((100 - score) / 100) * circumference;

    const getColor = () => {
        if (color) return color;
        if (score >= 85) return '#10b981'; // green
        if (score >= 70) return '#3b82f6'; // blue
        if (score >= 50) return '#f59e0b'; // amber
        return '#ef4444'; // red
    };

    return (
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
            <svg className="transform -rotate-90" width={size} height={size}>
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={6} className="text-white/5" />
                <motion.circle
                    cx={size / 2} cy={size / 2} r={radius} fill="none"
                    stroke={getColor()} strokeWidth={6} strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: progress }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold" style={{ color: getColor() }}>{score}</span>
            </div>
        </div>
    );
}

function KeywordChip({ keyword, matched }: { keyword: string; matched: boolean }) {
    return (
        <span className={cn(
            "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider border",
            matched ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20"
        )}>
            {matched ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
            {keyword}
        </span>
    );
}

// --- Main Architect Component ---

export default function ArchitectAnalysis() {
    const { resumeData } = useResumeStore();
    const [activeTab, setActiveTab] = useState<'audit' | 'align'>('audit');
    const [jobDescription, setJobDescription] = useState('');
    const [isExpanded, setIsExpanded] = useState(true);
    const [copiedKeyword, setCopiedKeyword] = useState<string | null>(null);

    // -- Audit Logic --
    const score = useMemo(() => {
        if (!resumeData) return null;
        return scoreResume(resumeData);
    }, [resumeData]);

    // -- Alignment Logic --
    const matchResult = useMemo((): JobMatchResult | null => {
        if (!resumeData || !jobDescription.trim()) return null;
        return matchJobDescription(resumeData, jobDescription);
    }, [resumeData, jobDescription]);

    const copyKeyword = (keyword: string) => {
        navigator.clipboard.writeText(keyword);
        setCopiedKeyword(keyword);
        setTimeout(() => setCopiedKeyword(null), 2000);
    };

    if (!resumeData) {
        return (
            <div className="p-6 glass-card border-l-4 border-l-purple-500 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                    <Layout className="w-6 h-6 text-purple-400" />
                    <h3 className="font-bold text-lg text-white">ARCHITECT</h3>
                </div>
                <p className="text-sm text-slate-400">Upload a resume to initialize structural analysis.</p>
            </div>
        );
    }

    return (
        <div className="glass-card overflow-hidden border border-white/10 rounded-xl relative">
            {/* Spark Effect for "AI" feel */}
            <div className="absolute top-0 right-0 p-2 opacity-50 pointer-events-none">
                <AISpark className="bg-purple-500 w-1 h-1" />
            </div>

            {/* Header */}
            <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-purple-500/20 rounded-md">
                        <Layout className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                        <h3 className="font-bold text-sm text-white tracking-wide">ARCHITECT</h3>
                        <p className="text-[10px] text-purple-300 uppercase tracking-wider font-semibold"> Analysis Active</p>
                    </div>
                </div>
                <button onClick={() => setIsExpanded(!isExpanded)} className="text-slate-400 hover:text-white transition-colors">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
            </div>

            {/* Collapsible Content */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                    >
                        {/* Tabs */}
                        <div className="flex border-b border-white/5">
                            <button
                                onClick={() => setActiveTab('audit')}
                                className={cn(
                                    "flex-1 py-3 text-xs font-medium text-center transition-colors relative",
                                    activeTab === 'audit' ? "text-white bg-white/5" : "text-slate-500 hover:text-slate-300"
                                )}
                            >
                                Structural Audit
                                {activeTab === 'audit' && (
                                    <div className="absolute bottom-0 left-0 w-full h-0.5 bg-purple-500" />
                                )}
                            </button>
                            <button
                                onClick={() => setActiveTab('align')}
                                className={cn(
                                    "flex-1 py-3 text-xs font-medium text-center transition-colors relative",
                                    activeTab === 'align' ? "text-white bg-white/5" : "text-slate-500 hover:text-slate-300"
                                )}
                            >
                                Job Alignment
                                {activeTab === 'align' && (
                                    <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-500" />
                                )}
                            </button>
                        </div>

                        {/* Content Area */}
                        <div className="p-4 bg-black/20">

                            {/* AUDIT TAB */}
                            {activeTab === 'audit' && score && (
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs text-slate-400 mb-1 uppercase font-bold tracking-wider">Overall Score</p>
                                            <h4 className={cn("text-2xl font-bold", score.totalScore >= 80 ? "text-emerald-400" : "text-amber-400")}>
                                                {score.totalScore}/100
                                            </h4>
                                        </div>
                                        <CircularProgress score={score.totalScore} size={64} />
                                    </div>

                                    <div className="space-y-3">
                                        <p className="text-xs text-purple-300 uppercase font-bold tracking-wider flex items-center gap-1">
                                            <AlertCircle className="w-3 h-3" />
                                            Critical Findings
                                        </p>
                                        <div className="space-y-2">
                                            {score.topSuggestions.slice(0, 3).map((sug, i) => (
                                                <div key={i} className="bg-white/5 p-2 rounded text-xs text-slate-300 border-l-2 border-amber-500 pl-3">
                                                    {sug}
                                                </div>
                                            ))}
                                            {score.topSuggestions.length === 0 && (
                                                <div className="text-xs text-slate-500 italic">No critical issues found. Good structure.</div>
                                            )}
                                        </div>
                                    </div>

                                    {/* ATS Check */}
                                    <div className={cn(
                                        "flex items-center gap-2 p-3 rounded border text-xs font-medium",
                                        score.atsCompatible ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                                    )}>
                                        {score.atsCompatible ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                                        {score.atsCompatible ? "ATS Readability: Optimized" : "ATS Readability: Issues Detected"}
                                    </div>
                                </div>
                            )}

                            {/* ALIGN TAB */}
                            {activeTab === 'align' && (
                                <div className="space-y-4">
                                    <textarea
                                        value={jobDescription}
                                        onChange={(e) => setJobDescription(e.target.value)}
                                        placeholder="Paste JD here to scan..."
                                        className="w-full h-24 bg-black/40 border border-white/10 rounded-lg p-3 text-xs text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-blue-500 transition-colors resize-none custom-scrollbar"
                                    />

                                    {matchResult ? (
                                        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                                            <div className="flex items-center justify-between p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                                                <span className="text-xs font-bold text-blue-300 uppercase tracking-wider">Match Score</span>
                                                <span className="text-xl font-bold text-blue-400">{matchResult.matchPercentage}%</span>
                                            </div>

                                            {matchResult.missingKeywords.length > 0 && (
                                                <div className="space-y-2">
                                                    <p className="text-xs text-rose-400 uppercase font-bold tracking-wider flex items-center gap-1">
                                                        <XCircle className="w-3 h-3" />
                                                        Missing Signals
                                                    </p>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {matchResult.missingKeywords.slice(0, 10).map(kw => (
                                                            <button
                                                                key={kw}
                                                                onClick={() => copyKeyword(kw)}
                                                                className="group relative inline-flex items-center gap-1"
                                                            >
                                                                <span className={cn(
                                                                    "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider border transition-colors",
                                                                    copiedKeyword === kw ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400" : "bg-rose-500/10 text-rose-400 border-rose-500/20 group-hover:bg-rose-500/20"
                                                                )}>
                                                                    {copiedKeyword === kw ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5 opacity-50" />}
                                                                    {kw}
                                                                </span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {matchResult.suggestions.length > 0 && (
                                                <div className="mt-3 space-y-2">
                                                    <p className="text-xs text-amber-400 uppercase font-bold tracking-wider flex items-center gap-1">
                                                        <Lightbulb className="w-3 h-3" />
                                                        Architect Suggestions
                                                    </p>
                                                    {matchResult.suggestions.slice(0, 2).map((s, i) => (
                                                        <div key={i} className="text-[10px] text-slate-400 border-l border-amber-500/50 pl-2">
                                                            {s.suggestion}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="text-center py-4">
                                            <FileSearch className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                                            <p className="text-xs text-slate-500">Paste a job description to analyze alignment.</p>
                                        </div>
                                    )}
                                </div>
                            )}

                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
