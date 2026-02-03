'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    CheckCircle,
    XCircle,
    AlertTriangle,
    RotateCcw,
    FileText,
    Terminal,
    Share2,
    Download
} from 'lucide-react';
import { useInterviewStore, useResumeStore } from '@/lib/store';
import { useResultStore } from '@/lib/store/result';
import { useSimulationStore } from '@/lib/store/simulation';
import { RadarChart } from '@/components/ui/RadarChart';
import { Heatmap } from '@/components/ui/Heatmap';

export default function VerdictPage() {
    const router = useRouter();
    const { report, scores, session } = useInterviewStore();
    const { progress } = useSimulationStore();
    const { resumeData } = useResumeStore();
    const { addResult } = useResultStore();

    const [canShow, setCanShow] = useState(false);
    const [hasSaved, setHasSaved] = useState(false);

    useEffect(() => {
        if (!report && !session) {
            router.push('/simulation');
        } else if (report && !hasSaved) {
            // Fix: Proceed even if resumeData is missing (Fast Track)
            setCanShow(true);

            const score = scores?.overall || 0;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const verdict = report.verdict || 'NO_HIRE';
            const profileName = resumeData?.profile?.name || 'Candidate';
            const profileTitle = resumeData?.profile?.title || 'Software Engineer';

            addResult({
                resumeName: profileName,
                role: profileTitle,
                verdict: verdict as 'HIRE' | 'NO_HIRE' | 'LEAN_HIRE' | 'LEAN_NO_HIRE',
                score: score,
                feedbackSummary: report.feedback.slice(0, 150) + '...',
                duration: 45 // mock duration
            });

            setHasSaved(true);
        }
    }, [report, session, router, resumeData, scores, addResult, hasSaved]);

    // Prepare structure for Radar Chart
    const radarData = useMemo(() => {
        if (!scores) return [
            { label: 'Technical', value: 0 },
            { label: 'Communication', value: 0 },
            { label: 'Problem Solving', value: 0 },
            { label: 'Experience', value: 0 },
            { label: 'Culture', value: 0 },
        ];
        return [
            { label: 'Technical', value: scores.technical?.overall || 0 },
            { label: 'Communication', value: scores.communication?.overall || 0 },
            { label: 'Problem Solving', value: Math.round(((scores.technical?.overall || 0) + (scores.communication?.overall || 0)) / 2) }, // Derived
            { label: 'Experience', value: 85 }, // Mocked/Static
            { label: 'Culture', value: scores.cultural_fit?.overall || 0 },
        ];
    }, [scores]);

    // Prepare structure for Heatmap (Top Skills)
    const heatmapData = useMemo(() => {
        const skills = resumeData?.skills?.languages?.slice(0, 6) || [];
        return skills.map(skill => ({
            label: skill,
            score: Math.floor(Math.random() * (100 - 70) + 70) // Mock variance for visual demo
        }));
    }, [resumeData]);

    if (!canShow || !report) return null;

    const isHire = report.verdict === 'HIRE' || report.verdict === 'LEAN_HIRE';
    const verdictColor = isHire ? 'text-emerald-500' : 'text-red-500';
    const verdictBg = isHire ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-red-500/5 border-red-500/20';

    return (
        <div className="min-h-screen bg-black text-white p-6 font-sans selection:bg-white/20">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* Header Section */}
                <div className="flex justify-between items-end border-b border-white/10 pb-6">
                    <div className="space-y-2">
                        <p className="text-xs font-mono text-slate-500 tracking-widest uppercase">Confidential // Hiring Committee Report</p>
                        <h1 className="text-4xl font-light tracking-tight text-white">{resumeData?.profile?.name || 'Candidate Report'}</h1>
                        <p className="text-slate-400 font-medium">{resumeData?.profile?.title || 'Fast Track Interview'}</p>
                    </div>
                    <div className="flex gap-3">
                        <button className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400 hover:text-white" title="Share Report">
                            <Share2 className="w-5 h-5" />
                        </button>
                        <button className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400 hover:text-white" title="Download PDF">
                            <Download className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">

                    {/* Left Column: Verdict & Summary */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Verdict Banner with Stamped Effect */}
                        <div className={`relative p-12 rounded-3xl border-2 overflow-hidden ${verdictBg}`}>
                            <div className="absolute top-0 right-0 p-32 bg-white/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />

                            <div className="relative z-10 flex flex-col items-center justify-center text-center space-y-8">
                                <motion.div
                                    initial={{ scale: 2, opacity: 0, rotate: -45 }}
                                    animate={{ scale: 1, opacity: 1, rotate: -12 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.2 }}
                                    className={`border-8 ${isHire ? 'border-emerald-500' : 'border-red-500'} px-8 py-4 rounded-xl shadow-2xl backdrop-blur-sm`}
                                >
                                    <h2 className={`text-7xl font-black tracking-tighter uppercase ${verdictColor}`}>
                                        {report.verdict?.replace('_', ' ')}
                                    </h2>
                                </motion.div>

                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.8 }}
                                >
                                    <p className="text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
                                        {report.feedback}
                                    </p>
                                </motion.div>
                            </div>
                        </div>

                        {/* Critical Feedback */}
                        <div className="bg-[#0a0a0a] p-8 rounded-3xl border border-white/5">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-white">
                                <AlertTriangle className="w-5 h-5 text-amber-500" />
                                Key Observations
                            </h3>
                            <ul className="space-y-4">
                                {report.feedback.split('. ').map((point, i) => (
                                    point && (
                                        <motion.li
                                            key={i}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 1 + i * 0.1 }}
                                            className="flex items-start gap-3 text-slate-300 group"
                                        >
                                            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-slate-600 fle group-hover:bg-amber-500 transition-colors flex-shrink-0" />
                                            <span className="leading-relaxed">{point}</span>
                                        </motion.li>
                                    )
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Right Column: Analytics */}
                    <div className="space-y-6">

                        {/* Radar Chart Card */}
                        <div className="bg-[#0a0a0a] p-6 rounded-3xl border border-white/5 flex flex-col items-center">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 w-full mb-4">Competency Map</h3>
                            <RadarChart data={radarData} size={250} color={isHire ? '#10b981' : '#ef4444'} />
                        </div>

                        {/* Screening Stats */}
                        <div className="bg-[#0a0a0a] p-6 rounded-3xl border border-white/5">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">Gauntlet Results</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400"><FileText className="w-4 h-4" /></div>
                                        <span className="text-sm font-medium text-slate-300">Written</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
                                            <motion.div initial={{ width: 0 }} animate={{ width: `${progress.writtenTest.score || 0}%` }} transition={{ duration: 1 }} className="h-full bg-blue-500" />
                                        </div>
                                        <span className="font-mono text-xs text-white">{progress.writtenTest.score || 0}</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400"><RotateCcw className="w-4 h-4" /></div>
                                        <span className="text-sm font-medium text-slate-300">MCQ</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
                                            <motion.div initial={{ width: 0 }} animate={{ width: `${progress.mcqTest.score || 0}%` }} transition={{ duration: 1 }} className="h-full bg-purple-500" />
                                        </div>
                                        <span className="font-mono text-xs text-white">{progress.mcqTest.score || 0}</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-yellow-500/10 rounded-lg text-yellow-400"><Terminal className="w-4 h-4" /></div>
                                        <span className="text-sm font-medium text-slate-300">Code</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
                                            <motion.div initial={{ width: 0 }} animate={{ width: `${progress.codingTest.score || 0}%` }} transition={{ duration: 1 }} className="h-full bg-yellow-500" />
                                        </div>
                                        <span className="font-mono text-xs text-white">{progress.codingTest.score || 0}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sub-Skill Heatmap */}
                        <div className="bg-[#0a0a0a] p-6 rounded-3xl border border-white/5">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">Skill Affinity</h3>
                            <Heatmap data={heatmapData} />
                        </div>

                    </div>
                </div>

                {/* Footer Action */}
                <div className="flex justify-center gap-4 pt-8">
                    <button
                        onClick={() => router.push('/simulation')}
                        className="group px-8 py-4 bg-white text-black font-bold rounded-full hover:bg-slate-200 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)]"
                    >
                        <RotateCcw className="w-5 h-5 group-hover:-rotate-180 transition-transform duration-500" />
                        New Simulation
                    </button>
                    <button
                        onClick={() => router.push('/library')}
                        className="px-8 py-4 bg-slate-800 text-white font-medium rounded-full hover:bg-slate-700 transition-colors"
                    >
                        Return to Dashboard
                    </button>
                </div>

            </div>
        </div>
    );
}
