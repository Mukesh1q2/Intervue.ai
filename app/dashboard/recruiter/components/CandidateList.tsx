'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Check, X, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Candidate {
    id: string;
    name: string;
    email: string;
    screeningScore: number | null;
    decision: string | null;
    status: string;
    aiSummary: string | null;
    displayId?: string;
    aiStrengths: string[];
    aiWeaknesses: string[];
    createdAt: Date;
    source: string;
}

export function CandidateList({ initialCandidates }: { initialCandidates: Candidate[] }) {
    const [candidates, setCandidates] = useState(initialCandidates);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [search, setSearch] = useState('');

    const toggleExpand = (id: string) => {
        setExpandedId(expandedId === id ? null : id);
    };

    const filteredCandidates = candidates.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase())
    );

    const getScoreColor = (score: number | null) => {
        if (!score) return 'text-muted-foreground';
        if (score >= 80) return 'text-emerald-500';
        if (score >= 60) return 'text-amber-500';
        return 'text-red-500';
    };

    const getDecisionBadge = (decision: string | null) => {
        switch (decision?.toUpperCase()) {
            case 'INTERVIEW':
                return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">Ready to Interview</span>;
            case 'REJECT':
                return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-500 border border-red-500/20">Rejected</span>;
            default:
                return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-500/10 text-slate-500 border border-slate-500/20">Review</span>;
        }
    };

    return (
        <div>
            {/* Toolbar */}
            <div className="p-4 border-b border-border flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search candidates by name or email..."
                        className="w-full pl-9 pr-4 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <button className="flex items-center gap-2 px-3 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm border border-border hover:bg-secondary/80 transition-colors">
                    <Filter className="w-4 h-4" />
                    Filter Status
                </button>
            </div>

            {/* List */}
            <div className="divide-y divide-border">
                {filteredCandidates.length === 0 ? (
                    <div className="p-12 text-center text-muted-foreground">
                        No candidates found.
                    </div>
                ) : (
                    filteredCandidates.map((candidate) => (
                        <div key={candidate.id} className="group bg-card transition-colors hover:bg-muted/30">
                            {/* Main Row */}
                            <div
                                className="p-4 grid grid-cols-12 gap-4 items-center cursor-pointer"
                                onClick={() => toggleExpand(candidate.id)}
                            >
                                <div className="col-span-4 md:col-span-3">
                                    <h3 className="font-semibold text-foreground">{candidate.name}</h3>
                                    <p className="text-xs text-muted-foreground truncate">{candidate.email}</p>
                                </div>

                                <div className="col-span-3 md:col-span-2">
                                    <div className={`font-bold text-lg ${getScoreColor(candidate.screeningScore)}`}>
                                        {candidate.screeningScore ?? '--'}
                                        <span className="text-xs text-muted-foreground font-normal ml-1">/ 100</span>
                                    </div>
                                </div>

                                <div className="col-span-3 md:col-span-3">
                                    {getDecisionBadge(candidate.decision)}
                                </div>

                                <div className="hidden md:flex col-span-3 items-center text-xs text-muted-foreground gap-2">
                                    <div className="bg-secondary px-2 py-1 rounded border border-border">
                                        {candidate.source}
                                    </div>
                                    <span>{new Date(candidate.createdAt).toLocaleDateString()}</span>
                                </div>

                                <div className="col-span-2 md:col-span-1 flex justify-end">
                                    {expandedId === candidate.id ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                                </div>
                            </div>

                            {/* Expanded Details */}
                            <AnimatePresence>
                                {expandedId === candidate.id && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="overflow-hidden border-t border-border/50 bg-secondary/20"
                                    >
                                        <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-primary/70"></span>
                                                    AI Summary
                                                </h4>
                                                <p className="text-sm text-muted-foreground leading-relaxed">
                                                    {candidate.aiSummary || "No AI summary available for this candidate."}
                                                </p>
                                            </div>

                                            <div className="space-y-4">
                                                <div>
                                                    <h4 className="text-sm font-semibold text-emerald-500 mb-2">Strengths</h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {candidate.aiStrengths.length > 0 ? candidate.aiStrengths.map((s, i) => (
                                                            <span key={i} className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded border border-emerald-500/20">
                                                                {s}
                                                            </span>
                                                        )) : <span className="text-xs text-muted-foreground">None listed</span>}
                                                    </div>
                                                </div>

                                                <h4 className="text-sm font-semibold text-amber-500 mb-2">Areas for Improvement</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {candidate.aiWeaknesses.length > 0 ? candidate.aiWeaknesses.map((w, i) => (
                                                        <span key={i} className="text-xs bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2.5 py-1 rounded border border-amber-500/20">
                                                            {w}
                                                        </span>
                                                    )) : <span className="text-xs text-muted-foreground">None listed</span>}
                                                </div>

                                                <div className="pt-2 flex gap-3">
                                                    <button className="flex-1 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
                                                        Schedule Interview
                                                    </button>
                                                    <button className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-secondary transition-colors">
                                                        View Full Profile
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
