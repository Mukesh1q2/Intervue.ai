'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User,
    Briefcase,
    Target,
    Upload,
    ArrowRight,
    ArrowLeft,
    Check,
    Loader2,
    Sparkles
} from 'lucide-react';

interface OnboardingData {
    fullName: string;
    title: string;
    experience: string;
    goals: string[];
    resumeUploaded: boolean;
}

const steps = [
    { id: 'welcome', title: 'Welcome', icon: Sparkles },
    { id: 'profile', title: 'Your Profile', icon: User },
    { id: 'goals', title: 'Your Goals', icon: Target },
    { id: 'resume', title: 'Resume', icon: Upload },
];

const experienceLevels = [
    { value: 'student', label: 'Student / Entry Level', description: '0-1 years' },
    { value: 'junior', label: 'Junior', description: '1-3 years' },
    { value: 'mid', label: 'Mid-Level', description: '3-5 years' },
    { value: 'senior', label: 'Senior', description: '5-10 years' },
    { value: 'lead', label: 'Lead / Manager', description: '10+ years' },
];

const careerGoals = [
    { id: 'new-job', label: 'Find a new job', icon: '🎯' },
    { id: 'career-change', label: 'Switch careers', icon: '🔄' },
    { id: 'upskill', label: 'Improve my skills', icon: '📈' },
    { id: 'salary', label: 'Get a higher salary', icon: '💰' },
    { id: 'remote', label: 'Find remote work', icon: '🏠' },
    { id: 'startup', label: 'Join a startup', icon: '🚀' },
];

export default function OnboardingPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [data, setData] = useState<OnboardingData>({
        fullName: '',
        title: '',
        experience: '',
        goals: [],
        resumeUploaded: false,
    });

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
        if (session?.user?.name) {
            setData(prev => ({ ...prev, fullName: session.user?.name || '' }));
        }
    }, [status, session, router]);

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-950">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleComplete = async () => {
        setIsLoading(true);
        // TODO: Save onboarding data to database
        await new Promise(resolve => setTimeout(resolve, 1500));
        router.push('/dashboard');
    };

    const toggleGoal = (goalId: string) => {
        setData(prev => ({
            ...prev,
            goals: prev.goals.includes(goalId)
                ? prev.goals.filter(g => g !== goalId)
                : [...prev.goals, goalId],
        }));
    };

    const renderStep = () => {
        switch (currentStep) {
            case 0: // Welcome
                return (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="text-center"
                    >
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-ai flex items-center justify-center mx-auto mb-6">
                            <Sparkles className="w-10 h-10 text-white" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-4">
                            Welcome to Intervue AI, {data.fullName || 'there'}! 👋
                        </h2>
                        <p className="text-lg text-slate-400 mb-8 max-w-md mx-auto">
                            Let's set up your profile so we can personalize your experience and help you land your dream job.
                        </p>
                        <div className="flex items-center justify-center gap-4 text-sm text-slate-500">
                            <div className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-green-400" />
                                Takes 2 minutes
                            </div>
                            <div className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-green-400" />
                                Skip anytime
                            </div>
                        </div>
                    </motion.div>
                );

            case 1: // Profile
                return (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                    >
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold text-white mb-2">Tell us about yourself</h2>
                            <p className="text-slate-400">This helps us tailor interview questions and job matches.</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Your Job Title</label>
                            <input
                                type="text"
                                value={data.title}
                                onChange={(e) => setData({ ...data, title: e.target.value })}
                                placeholder="e.g. Software Engineer, Product Manager"
                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-3">Experience Level</label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {experienceLevels.map((level) => (
                                    <button
                                        key={level.value}
                                        onClick={() => setData({ ...data, experience: level.value })}
                                        className={`p-4 rounded-xl border text-left transition-all ${data.experience === level.value
                                                ? 'border-primary bg-primary/10'
                                                : 'border-white/10 hover:border-white/20'
                                            }`}
                                    >
                                        <div className="font-medium text-white">{level.label}</div>
                                        <div className="text-sm text-slate-400">{level.description}</div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                );

            case 2: // Goals
                return (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                    >
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold text-white mb-2">What are your goals?</h2>
                            <p className="text-slate-400">Select all that apply. We'll customize your experience.</p>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {careerGoals.map((goal) => (
                                <button
                                    key={goal.id}
                                    onClick={() => toggleGoal(goal.id)}
                                    className={`p-4 rounded-xl border text-center transition-all ${data.goals.includes(goal.id)
                                            ? 'border-primary bg-primary/10'
                                            : 'border-white/10 hover:border-white/20'
                                        }`}
                                >
                                    <div className="text-2xl mb-2">{goal.icon}</div>
                                    <div className="text-sm font-medium text-white">{goal.label}</div>
                                </button>
                            ))}
                        </div>
                    </motion.div>
                );

            case 3: // Resume
                return (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                    >
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold text-white mb-2">Upload your resume</h2>
                            <p className="text-slate-400">We'll extract your skills and experience automatically.</p>
                        </div>

                        <div className="border-2 border-dashed border-white/20 rounded-2xl p-12 text-center hover:border-primary/50 transition-colors cursor-pointer">
                            <Upload className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                            <p className="text-white font-medium mb-2">Drop your resume here</p>
                            <p className="text-sm text-slate-400 mb-4">or click to browse (PDF, DOCX)</p>
                            <input type="file" className="hidden" accept=".pdf,.docx,.doc" />
                            <button className="px-6 py-2 bg-white/5 border border-white/10 rounded-xl text-white hover:bg-white/10 transition-colors">
                                Select File
                            </button>
                        </div>

                        <button
                            onClick={() => setData({ ...data, resumeUploaded: false })}
                            className="w-full text-center text-slate-400 hover:text-white transition-colors text-sm"
                        >
                            Skip for now — I'll build my resume later
                        </button>
                    </motion.div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-ai/10 rounded-full blur-3xl" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl relative z-10"
            >
                {/* Progress */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        {steps.map((step, index) => (
                            <div
                                key={step.id}
                                className={`flex items-center ${index < steps.length - 1 ? 'flex-1' : ''}`}
                            >
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${index < currentStep
                                        ? 'bg-primary text-white'
                                        : index === currentStep
                                            ? 'bg-gradient-to-r from-primary to-ai text-white'
                                            : 'bg-white/5 text-slate-500'
                                    }`}>
                                    {index < currentStep ? (
                                        <Check className="w-5 h-5" />
                                    ) : (
                                        <step.icon className="w-5 h-5" />
                                    )}
                                </div>
                                {index < steps.length - 1 && (
                                    <div className={`flex-1 h-0.5 mx-2 ${index < currentStep ? 'bg-primary' : 'bg-white/10'
                                        }`} />
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="text-center text-sm text-slate-400">
                        Step {currentStep + 1} of {steps.length}: {steps[currentStep].title}
                    </div>
                </div>

                {/* Content */}
                <div className="glass-card p-8 min-h-[400px] flex flex-col">
                    <AnimatePresence mode="wait">
                        {renderStep()}
                    </AnimatePresence>

                    {/* Navigation */}
                    <div className="flex items-center justify-between mt-auto pt-8">
                        <button
                            onClick={handleBack}
                            disabled={currentStep === 0}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${currentStep === 0
                                    ? 'text-slate-600 cursor-not-allowed'
                                    : 'text-slate-400 hover:text-white'
                                }`}
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back
                        </button>

                        {currentStep < steps.length - 1 ? (
                            <button
                                onClick={handleNext}
                                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-ai text-white font-medium rounded-xl hover:opacity-90 transition-all"
                            >
                                Continue
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        ) : (
                            <button
                                onClick={handleComplete}
                                disabled={isLoading}
                                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-ai text-white font-medium rounded-xl hover:opacity-90 transition-all disabled:opacity-50"
                            >
                                {isLoading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        Complete Setup
                                        <Check className="w-4 h-4" />
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
