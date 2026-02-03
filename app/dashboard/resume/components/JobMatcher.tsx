'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileSearch,
    ChevronDown,
    ChevronUp,
    CheckCircle2,
    XCircle,
    Lightbulb,
    TrendingUp,
    TrendingDown,
    Sparkles,
    Copy,
    Check
} from 'lucide-react';
import { useResumeStore } from '@/lib/store';
import { matchJobDescription, JobMatchResult } from '@/lib/services/jobMatcher';
import { cn } from '@/lib/utils';

// Match Percentage Circle
function MatchCircle({ percentage }: { percentage: number }) {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const progress = ((100 - percentage) / 100) * circumference;

    const getColor = () => {
        if (percentage >= 80) return '#10b981';
        if (percentage >= 60) return '#3b82f6';
        if (percentage >= 40) return '#f59e0b';
        return '#ef4444';
    };

    const getLabel = () => {
        if (percentage >= 80) return 'Strong Match';
        if (percentage >= 60) return 'Good Match';
        if (percentage >= 40) return 'Partial Match';
        return 'Needs Work';
    };

    return (
        <div className="flex items-center gap-4">
            <div className="relative w-24 h-24">
                <svg className="transform -rotate-90" width={96} height={96}>
                    <circle
                        cx={48}
                        cy={48}
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth={6}
                    />
                    <motion.circle
                        cx={48}
                        cy={48}
                        r={radius}
                        fill="none"
                        stroke={getColor()}
                        strokeWidth={6}
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: progress }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.span
                        className="text-2xl font-bold"
                        style={{ color: getColor() }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        {percentage}%
                    </motion.span>
                </div>
            </div>
            <div>
                <p className="text-sm font-medium text-gray-200">{getLabel()}</p>
                <p className="text-xs text-gray-500">Job match score</p>
            </div>
        </div>
    );
}

// Keyword Chip
function KeywordChip({ keyword, matched }: { keyword: string; matched: boolean }) {
    return (
        <span className={cn(
            "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
            matched
                ? "bg-green-500/10 text-green-400 border border-green-500/30"
                : "bg-red-500/10 text-red-400 border border-red-500/30"
        )}>
            {matched ? (
                <CheckCircle2 className="w-3 h-3" />
            ) : (
                <XCircle className="w-3 h-3" />
            )}
            {keyword}
        </span>
    );
}

export default function JobMatcher() {
    const { resumeData } = useResumeStore();
    const [jobDescription, setJobDescription] = useState('');
    const [isExpanded, setIsExpanded] = useState(true);
    const [showDetails, setShowDetails] = useState(false);
    const [copiedKeyword, setCopiedKeyword] = useState<string | null>(null);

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
            <div className="p-4 glass-card text-center">
                <p className="text-sm text-gray-400">Upload a resume first</p>
            </div>
        );
    }

    return (
        <div className="glass-card overflow-hidden">
            {/* Header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full p-4 flex items-center justify-between hover:bg-glass-light transition-colors"
            >
                <div className="flex items-center gap-2">
                    <FileSearch className="w-5 h-5 text-blue-400" />
                    <span className="font-semibold text-gray-200">Job Matcher</span>
                </div>
                <div className="flex items-center gap-2">
                    {matchResult && (
                        <span className={cn(
                            "text-sm font-bold",
                            matchResult.matchPercentage >= 60 ? "text-green-400" :
                                matchResult.matchPercentage >= 40 ? "text-amber-400" : "text-red-400"
                        )}>
                            {matchResult.matchPercentage}% Match
                        </span>
                    )}
                    {isExpanded ?
                        <ChevronUp className="w-4 h-4 text-gray-500" /> :
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                    }
                </div>
            </button>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-glass-border"
                    >
                        <div className="p-4 space-y-4">
                            {/* Job Description Input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Paste Job Description
                                </label>
                                <textarea
                                    value={jobDescription}
                                    onChange={(e) => setJobDescription(e.target.value)}
                                    placeholder="Paste the job description here to see how well your resume matches..."
                                    className="w-full h-32 px-4 py-3 bg-glass-heavy border border-glass-border rounded-lg text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-primary/50 resize-none"
                                />
                            </div>

                            {/* Match Results */}
                            {matchResult && matchResult.matchPercentage > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-4"
                                >
                                    {/* Score Circle + Stats */}
                                    <div className="flex items-center justify-between">
                                        <MatchCircle percentage={matchResult.matchPercentage} />

                                        <div className="text-right space-y-1">
                                            <div className="flex items-center gap-2 justify-end">
                                                <TrendingUp className="w-4 h-4 text-green-400" />
                                                <span className="text-sm text-gray-300">
                                                    {matchResult.matchedKeywords.length} keywords matched
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 justify-end">
                                                <TrendingDown className="w-4 h-4 text-red-400" />
                                                <span className="text-sm text-gray-300">
                                                    {matchResult.missingKeywords.length} keywords missing
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Strength & Gap Areas */}
                                    <div className="grid grid-cols-2 gap-3">
                                        {matchResult.strengthAreas.length > 0 && (
                                            <div className="p-3 bg-green-500/5 border border-green-500/20 rounded-lg">
                                                <p className="text-xs font-medium text-green-400 mb-2">Strengths</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {matchResult.strengthAreas.map(area => (
                                                        <span key={area} className="text-xs text-green-300 bg-green-500/10 px-2 py-0.5 rounded">
                                                            {area}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        {matchResult.gapAreas.length > 0 && (
                                            <div className="p-3 bg-red-500/5 border border-red-500/20 rounded-lg">
                                                <p className="text-xs font-medium text-red-400 mb-2">Gaps</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {matchResult.gapAreas.map(area => (
                                                        <span key={area} className="text-xs text-red-300 bg-red-500/10 px-2 py-0.5 rounded">
                                                            {area}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Toggle Details */}
                                    <button
                                        onClick={() => setShowDetails(!showDetails)}
                                        className="w-full text-center text-xs text-gray-400 hover:text-gray-300 py-2"
                                    >
                                        {showDetails ? 'Hide Details' : 'Show Keyword Details'}
                                    </button>

                                    <AnimatePresence>
                                        {showDetails && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="space-y-4"
                                            >
                                                {/* Matched Keywords */}
                                                {matchResult.matchedKeywords.length > 0 && (
                                                    <div>
                                                        <p className="text-xs font-medium text-gray-400 mb-2">Matched Keywords</p>
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {matchResult.matchedKeywords.map(kw => (
                                                                <KeywordChip key={kw} keyword={kw} matched={true} />
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Missing Keywords with Copy */}
                                                {matchResult.missingKeywords.length > 0 && (
                                                    <div>
                                                        <p className="text-xs font-medium text-gray-400 mb-2">Missing Keywords (click to copy)</p>
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {matchResult.missingKeywords.slice(0, 15).map(kw => (
                                                                <button
                                                                    key={kw}
                                                                    onClick={() => copyKeyword(kw)}
                                                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 transition-colors"
                                                                >
                                                                    {copiedKeyword === kw ? (
                                                                        <Check className="w-3 h-3" />
                                                                    ) : (
                                                                        <Copy className="w-3 h-3" />
                                                                    )}
                                                                    {kw}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Top Suggestions */}
                                    {matchResult.suggestions.length > 0 && (
                                        <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-lg">
                                            <div className="flex items-center gap-2 mb-3">
                                                <Sparkles className="w-4 h-4 text-blue-400" />
                                                <span className="text-sm font-medium text-blue-400">Suggestions to Improve Match</span>
                                            </div>
                                            <ul className="space-y-2">
                                                {matchResult.suggestions.slice(0, 4).map((sug, i) => (
                                                    <li key={i} className="text-xs text-gray-300 flex items-start gap-2">
                                                        <Lightbulb className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                                                        <span>{sug.suggestion}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </motion.div>
                            )}

                            {/* Empty State */}
                            {(!matchResult || matchResult.matchPercentage === 0) && jobDescription.trim() && (
                                <div className="text-center py-4">
                                    <p className="text-sm text-gray-400">No keywords found. Try pasting a more detailed job description.</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
