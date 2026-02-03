'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Trophy, ArrowRight, CheckCircle2, XCircle, BarChart3, Clock, Target, Zap } from 'lucide-react';
import { useSimulationStore } from '@/lib/store/simulation';
import { useResumeStore } from '@/lib/store';

export default function ResultsPage() {
    const router = useRouter();
    const { progress } = useSimulationStore();
    const { resumeData } = useResumeStore();

    const mcqScore = progress.mcqTest?.score || 0;
    const writtenScore = progress.writtenTest?.score || 0;
    const overallScore = Math.round((mcqScore + writtenScore) / 2);

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-emerald-400';
        if (score >= 60) return 'text-amber-400';
        return 'text-red-400';
    };

    const getScoreBg = (score: number) => {
        if (score >= 80) return 'bg-emerald-500/20 border-emerald-500/50';
        if (score >= 60) return 'bg-amber-500/20 border-amber-500/50';
        return 'bg-red-500/20 border-red-500/50';
    };

    const getVerdict = (score: number) => {
        if (score >= 80) return { text: 'Excellent Performance', icon: Trophy, color: 'text-emerald-400' };
        if (score >= 60) return { text: 'Good Progress', icon: CheckCircle2, color: 'text-amber-400' };
        return { text: 'Needs Improvement', icon: Target, color: 'text-red-400' };
    };

    const verdict = getVerdict(overallScore);

    return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 max-w-2xl w-full"
            >
                {/* Header */}
                <div className="text-center mb-12">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', delay: 0.2 }}
                        className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl ${getScoreBg(overallScore)} mb-6`}
                    >
                        <verdict.icon className={`w-10 h-10 ${verdict.color}`} />
                    </motion.div>

                    <h1 className="text-4xl font-bold mb-2">Simulation Complete</h1>
                    <p className={`text-xl font-medium ${verdict.color}`}>{verdict.text}</p>
                </div>

                {/* Score Card */}
                <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-8 mb-8">
                    <div className="text-center mb-8">
                        <p className="text-sm text-slate-400 uppercase tracking-wider mb-2">Overall Score</p>
                        <div className={`text-7xl font-bold ${getScoreColor(overallScore)}`}>
                            {overallScore}%
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="text-center p-4 bg-slate-800/50 rounded-xl border border-white/5">
                            <BarChart3 className="w-6 h-6 text-indigo-400 mx-auto mb-2" />
                            <p className="text-xs text-slate-500 uppercase mb-1">MCQ Round</p>
                            <p className={`text-2xl font-bold ${getScoreColor(mcqScore)}`}>{mcqScore}%</p>
                        </div>
                        <div className="text-center p-4 bg-slate-800/50 rounded-xl border border-white/5">
                            <Zap className="w-6 h-6 text-amber-400 mx-auto mb-2" />
                            <p className="text-xs text-slate-500 uppercase mb-1">Written Test</p>
                            <p className={`text-2xl font-bold ${getScoreColor(writtenScore)}`}>{writtenScore}%</p>
                        </div>
                    </div>
                </div>

                {/* Next Steps */}
                <div className="space-y-4">
                    <button
                        onClick={() => router.push('/dashboard/interview')}
                        className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-medium flex items-center justify-center gap-3 transition-colors"
                    >
                        Continue to Interview
                        <ArrowRight className="w-5 h-5" />
                    </button>

                    <button
                        onClick={() => router.push('/dashboard/simulation')}
                        className="w-full py-4 px-6 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium flex items-center justify-center gap-3 transition-colors border border-white/10"
                    >
                        Try Another Simulation
                    </button>

                    <button
                        onClick={() => router.push('/library')}
                        className="w-full py-3 text-slate-400 hover:text-white transition-colors text-sm"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
