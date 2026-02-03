'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronDown,
    ChevronUp,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Target,
    Lightbulb,
    TrendingUp
} from 'lucide-react';
import { useResumeStore } from '@/lib/store';
import { scoreResume, ScoreCategory } from '@/lib/services/resumeScorer';
import { cn } from '@/lib/utils';

// Circular Progress Component
function CircularProgress({ score, size = 120 }: { score: number; size?: number }) {
    const radius = (size - 12) / 2;
    const circumference = 2 * Math.PI * radius;
    const progress = ((100 - score) / 100) * circumference;

    const getColor = () => {
        if (score >= 85) return '#10b981'; // green
        if (score >= 70) return '#3b82f6'; // blue
        if (score >= 50) return '#f59e0b'; // amber
        return '#ef4444'; // red
    };

    const getLabel = () => {
        if (score >= 85) return 'Excellent';
        if (score >= 70) return 'Good';
        if (score >= 50) return 'Needs Work';
        return 'Poor';
    };

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg className="transform -rotate-90" width={size} height={size}>
                {/* Background circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth={8}
                />
                {/* Progress circle */}
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={getColor()}
                    strokeWidth={8}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: progress }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                />
            </svg>
            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <motion.span
                    key={score} // Key triggers re-animation on change
                    className="text-3xl font-bold"
                    style={{ color: getColor() }}
                    initial={{ opacity: 0.5, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                    {score}
                </motion.span>
                <span className="text-xs text-muted-foreground">{getLabel()}</span>
            </div>
        </div>
    );
}

// Category Score Bar
function CategoryBar({ category, expanded, onClick }: {
    category: ScoreCategory;
    expanded: boolean;
    onClick: () => void;
}) {
    const getStatusIcon = () => {
        switch (category.status) {
            case 'excellent': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
            case 'good': return <CheckCircle2 className="w-4 h-4 text-blue-500" />;
            case 'needs-work': return <AlertCircle className="w-4 h-4 text-amber-500" />;
            case 'poor': return <XCircle className="w-4 h-4 text-red-500" />;
        }
    };

    const getBarColor = () => {
        switch (category.status) {
            case 'excellent': return 'bg-green-500';
            case 'good': return 'bg-blue-500';
            case 'needs-work': return 'bg-amber-500';
            case 'poor': return 'bg-red-500';
        }
    };

    return (
        <div className="border border-glass-border rounded-lg overflow-hidden">
            <button
                onClick={onClick}
                className="w-full p-3 flex items-center gap-3 hover:bg-glass-light transition-colors"
            >
                {getStatusIcon()}
                <div className="flex-1 text-left">
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-foreground">{category.name}</span>
                        <span className="text-xs text-muted-foreground">{category.score}/100</span>
                    </div>
                    <div className="h-1.5 bg-glass-heavy rounded-full overflow-hidden">
                        <motion.div
                            className={cn("h-full rounded-full", getBarColor())}
                            initial={{ width: 0 }}
                            animate={{ width: `${category.score}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                        />
                    </div>
                </div>
                {category.suggestions.length > 0 && (
                    expanded ?
                        <ChevronUp className="w-4 h-4 text-gray-500" /> :
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                )}
            </button>

            <AnimatePresence>
                {expanded && category.suggestions.length > 0 && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-glass-border"
                    >
                        <ul className="p-3 space-y-2">
                            {category.suggestions.map((suggestion, i) => (
                                <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                                    <Lightbulb className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                                    <span>{suggestion}</span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default function ResumeScore() {
    const { resumeData } = useResumeStore();
    const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
    const [isExpanded, setIsExpanded] = useState(true);

    const score = useMemo(() => {
        if (!resumeData) return null;
        return scoreResume(resumeData);
    }, [resumeData]);

    if (!resumeData || !score) {
        return (
            <div className="p-4 glass-card text-center">
                <p className="text-sm text-muted-foreground">Upload a resume to see score</p>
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
                    <Target className="w-5 h-5 text-primary" />
                    <span className="font-semibold text-foreground">Resume Score</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-green-500/10 rounded-full border border-green-500/20">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        <span className="text-[10px] font-medium text-green-400 uppercase tracking-wider">Live</span>
                    </div>
                    <span className={cn(
                        "text-sm font-bold",
                        score.totalScore >= 70 ? "text-green-400" :
                            score.totalScore >= 50 ? "text-amber-400" : "text-red-400"
                    )}>
                        {score.totalScore}/100
                    </span>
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
                        {/* Score Circle */}
                        <div className="p-6 flex flex-col items-center">
                            <CircularProgress score={score.totalScore} />

                            {/* ATS Badge */}
                            <div className={cn(
                                "mt-4 px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5",
                                score.atsCompatible
                                    ? "bg-green-500/10 text-green-400 border border-green-500/30"
                                    : "bg-red-500/10 text-red-400 border border-red-500/30"
                            )}>
                                {score.atsCompatible ? (
                                    <>
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        ATS Compatible
                                    </>
                                ) : (
                                    <>
                                        <AlertCircle className="w-3.5 h-3.5" />
                                        ATS Issues Found
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Categories */}
                        <div className="px-4 pb-4 space-y-2">
                            {score.categories.map((cat) => (
                                <CategoryBar
                                    key={cat.name}
                                    category={cat}
                                    expanded={expandedCategory === cat.name}
                                    onClick={() => setExpandedCategory(
                                        expandedCategory === cat.name ? null : cat.name
                                    )}
                                />
                            ))}
                        </div>

                        {/* Top Suggestions */}
                        {score.topSuggestions.length > 0 && (
                            <div className="mx-4 mb-4 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                                <div className="flex items-center gap-2 mb-3">
                                    <TrendingUp className="w-4 h-4 text-primary" />
                                    <span className="text-sm font-medium text-primary">Quick Wins</span>
                                </div>
                                <ul className="space-y-2">
                                    {score.topSuggestions.slice(0, 3).map((suggestion, i) => (
                                        <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                                            <span className="text-primary">•</span>
                                            {suggestion}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
