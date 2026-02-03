'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
    Zap,
    Trophy,
    ArrowRight,
    Clock,
    ShieldCheck,
    Brain,
    Code,
    BookOpen,
    CheckCircle2
} from 'lucide-react';
import { geminiService } from '@/lib/services/gemini';
import { Loader2, ScanLine, X } from 'lucide-react';
import { useResumeStore, useInterviewStore } from '@/lib/store';
import { useSimulationStore } from '@/lib/store/simulation';
import { cn } from '@/lib/utils';
import { QUESTION_BANK } from '@/lib/data/question-bank';
import { AnimatePresence } from 'framer-motion';

export default function SimulationModePage() {
    const router = useRouter();
    const { resumeData, setIntelligenceProfile } = useResumeStore();
    const { setMode } = useSimulationStore();
    const { startSession } = useInterviewStore();
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [showPracticeModal, setShowPracticeModal] = useState(false);

    // Redirect if no resume found ONLY if not willing to practice
    // logic moved to button click handling

    const handleModeSelect = async (mode: 'fast-track' | 'pro-pipeline') => {
        if (!resumeData) {
            router.push('/dashboard/resume');
            return;
        }

        setMode(mode);
        if (mode === 'fast-track') {
            router.push('/dashboard/interview'); // Direct to existing interview room
        } else {
            if (resumeData && !resumeData.intelligence_profile) {
                setIsAnalyzing(true);
                try {
                    // Artificial delay for "Scanning" feel if API is too fast
                    const [profile] = await Promise.all([
                        geminiService.generateDeepIntelligence(resumeData),
                        new Promise(resolve => setTimeout(resolve, 2000))
                    ]);

                    setIntelligenceProfile(profile);
                    router.push('/dashboard/simulation/mcq');
                } catch (error) {
                    console.error("Analysis failed", error);
                    setIsAnalyzing(false);
                    // Fallback: Proceed anyway
                    router.push('/dashboard/simulation/mcq');
                }
            } else {
                router.push('/dashboard/simulation/mcq'); // Start the gauntlet
            }
        }
    };

    const handlePracticeSelect = (roleKey: string) => {
        const currentResume = useResumeStore.getState().resumeData;
        let sessionData;

        if (currentResume) {
            // Use real data but override target role
            sessionData = {
                ...currentResume,
                intelligence_profile: {
                    ...currentResume.intelligence_profile,
                    detected_role: roleKey.replace('_', ' '),
                }
            };
        } else {
            // Fallback: Create Mock Data for users without resume
            sessionData = {
                id: 'practice-user',
                fileName: 'Practice Session',
                fileContent: '',
                processingStatus: 'completed',
                profile: {
                    name: 'Practice User',
                    email: 'user@practice.com',
                    phone: 'N/A',
                    location: 'Remote',
                    linkedin: '',
                    github: '',
                    portfolio: '',
                    title: roleKey.replace('_', ' '),
                    summary: 'Practice Session User'
                },
                skills: {
                    languages: [],
                    frameworks: [],
                    tools: [],
                    concepts: [],
                    softSkills: []
                },
                experience: [],
                projects: [],
                education: [],
                intelligence_profile: {
                    detected_role: roleKey.replace('_', ' '),
                    seniority_level: 'Mid-Senior',
                    technical_breadth: 85,
                    depth_score: 80,
                    communication_score: 90,
                    question_bank: {
                        technical_questions: [],
                        behavioral_questions: [],
                        system_design: [],
                        mcq_set: []
                    },
                    key_strengths: ['Initiative', 'Technical Curiosity'],
                    growth_areas: []
                },
                confidence_map: {}
            };
        }

        // Set it in ResumeStore and Start Session
        useResumeStore.getState().setResumeData(sessionData as any);
        if (sessionData.intelligence_profile) {
            useResumeStore.getState().setIntelligenceProfile(sessionData.intelligence_profile as any);
        }

        startSession(sessionData as any, undefined, undefined, roleKey);
        router.push('/dashboard/interview');
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    // REMOVED early return to allow Practice Mode rendering even without resume
    // if (!resumeData) return null;

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Loading Overlay */}
            {isAnalyzing && (
                <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur-sm flex flex-col items-center justify-center">
                    <div className="relative w-32 h-32 mb-8">
                        <div className="absolute inset-0 border-4 border-primary/20 rounded-full animate-ping" />
                        <div className="absolute inset-0 border-4 border-t-primary rounded-full animate-spin" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <ScanLine className="w-12 h-12 text-primary animate-pulse" />
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold text-primary mb-2 animate-pulse">DEEP SCANNING RESUME</h2>
                    <p className="text-muted-foreground font-mono">Generative Intelligence Active...</p>
                    <div className="w-64 h-1 bg-muted mt-8 rounded-full overflow-hidden">
                        <div className="h-full bg-primary animate-progress" />
                    </div>
                </div>
            )}

            {/* Background Gradients */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-50 block" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-ai/10 rounded-full blur-3xl opacity-50 block" />
            </div>

            {/* Back Navigation */}
            <div className="absolute top-6 left-6 z-20">
                <button
                    onClick={() => router.push('/dashboard')}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card/50 hover:bg-card border border-border backdrop-blur-sm transition-colors text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowRight className="w-4 h-4 rotate-180" />
                    Back to Dashboard
                </button>
            </div>

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="max-w-6xl w-full z-10"
            >
                <div className="text-center mb-16">
                    <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-border mb-6">
                        <Brain className="w-4 h-4 text-primary" />
                        <span className="text-sm text-muted-foreground">AI Hiring Simulator v3.0</span>
                    </motion.div>

                    <motion.h1 variants={itemVariants} className="text-5xl font-bold mb-4 text-foreground">
                        <span className="text-foreground">Choose Your</span> <span className="bg-gradient-to-r from-primary to-ai bg-clip-text text-transparent">Challenge</span>
                    </motion.h1>

                    <motion.p variants={itemVariants} className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Select how you want to be evaluated. Both paths lead to detailed feedback, but the journey differs.
                    </motion.p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                    {/* FAST TRACK CARD */}
                    <motion.div
                        variants={itemVariants}
                        whileHover={{ scale: 1.02 }}
                        className="group relative"
                        onClick={() => handleModeSelect('fast-track')}
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />

                        <div className="relative bg-card p-10 h-full rounded-3xl border border-border hover:border-blue-500/30 transition-all cursor-pointer flex flex-col shadow-sm">
                            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                                <Zap className="w-8 h-8 text-blue-500" />
                            </div>

                            <h3 className="text-3xl font-bold text-foreground mb-4 group-hover:text-blue-500 transition-colors">Fast Track</h3>
                            <p className="text-muted-foreground mb-8 flex-1">
                                Skip the screening rounds and jump directly into the technical interview. Best for quick practice and immediate feedback.
                            </p>

                            <div className="space-y-4 mb-8">
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <Clock className="w-4 h-4 text-blue-500" />
                                    <span>~15 Minutes</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <ArrowRight className="w-4 h-4 text-blue-500" />
                                    <span>Direct Interview Access</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-8 border-t border-border">
                                <span className="text-sm font-medium text-blue-500 group-hover:tracking-wider transition-all">START NOW</span>
                                <ArrowRight className="w-5 h-5 text-blue-500 group-hover:translate-x-2 transition-transform" />
                            </div>
                        </div>
                    </motion.div>

                    {/* PRO PIPELINE CARD */}
                    <motion.div
                        variants={itemVariants}
                        whileHover={{ scale: 1.02 }}
                        className="group relative"
                        onClick={() => handleModeSelect('pro-pipeline')}
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-purple-500/10 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />

                        <div className="relative bg-card p-10 h-full rounded-3xl border border-border hover:border-amber-500/30 transition-all cursor-pointer flex flex-col shadow-sm">
                            <div className="absolute top-6 right-6 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-500 tracking-wider">
                                RECOMMENDED
                            </div>

                            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                                <Trophy className="w-8 h-8 text-amber-500" />
                            </div>

                            <h3 className="text-3xl font-bold text-foreground mb-4 group-hover:text-amber-500 transition-colors">Career Simulation</h3>
                            <p className="text-muted-foreground mb-8 flex-1">
                                The full FAANG hiring experience. Pass written tests, coding challenges, and MCQs to earn your interview.
                            </p>

                            <div className="space-y-4 mb-8">
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <ShieldCheck className="w-4 h-4 text-amber-500" />
                                    <span>Rigorous Screening Rounds</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <Code className="w-4 h-4 text-amber-500" />
                                    <span>Live Coding Tests</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <Clock className="w-4 h-4 text-amber-500" />
                                    <span>~45 Minutes</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-8 border-t border-border">
                                <span className="text-sm font-medium text-amber-500 group-hover:tracking-wider transition-all">ENTER GAUNTLET</span>
                                <ArrowRight className="w-5 h-5 text-amber-500 group-hover:translate-x-2 transition-transform" />
                            </div>
                        </div>
                    </motion.div>
                    {/* PRACTICE MODE CARD */}
                    <motion.div
                        variants={itemVariants}
                        whileHover={{ scale: 1.02 }}
                        className="group relative"
                        onClick={() => setShowPracticeModal(true)}
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />

                        <div className="relative bg-card p-10 h-full rounded-3xl border border-border hover:border-green-500/30 transition-all cursor-pointer flex flex-col shadow-sm">
                            <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                                <BookOpen className="w-8 h-8 text-green-500" />
                            </div>

                            <h3 className="text-3xl font-bold text-foreground mb-4 group-hover:text-green-500 transition-colors">Practice Mode</h3>
                            <p className="text-muted-foreground mb-8 flex-1">
                                No resume? No problem. Pick a role (AI Engineer, ML Engineer) and practice specifically for that domain.
                            </p>

                            <div className="space-y-4 mb-8">
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <Clock className="w-4 h-4 text-green-500" />
                                    <span>~20 Minutes</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <Zap className="w-4 h-4 text-green-500" />
                                    <span>Targeted Questions</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-8 border-t border-border">
                                <span className="text-sm font-medium text-green-500 group-hover:tracking-wider transition-all">START PRACTICE</span>
                                <ArrowRight className="w-5 h-5 text-green-500 group-hover:translate-x-2 transition-transform" />
                            </div>
                        </div>
                    </motion.div>
                </div>
            </motion.div>

            {/* Practice Role Modal */}
            <AnimatePresence>
                {showPracticeModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-card border border-border rounded-2xl p-8 max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-lg"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-foreground">Select a Role</h2>
                                <button
                                    onClick={() => setShowPracticeModal(false)}
                                    className="p-2 hover:bg-muted rounded-full transition-colors"
                                >
                                    <X className="w-5 h-5 text-muted-foreground" />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {Object.entries(QUESTION_BANK).map(([key, data]) => (
                                    <button
                                        key={key}
                                        onClick={() => handlePracticeSelect(key)}
                                        className="text-left p-4 rounded-xl border border-border hover:border-green-500/50 hover:bg-green-500/5 transition-all group"
                                    >
                                        <h3 className="font-bold text-foreground group-hover:text-green-500 mb-1">
                                            {data.roleName}
                                        </h3>
                                        <p className="text-xs text-muted-foreground line-clamp-2">
                                            {data.topics.join(', ')}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
