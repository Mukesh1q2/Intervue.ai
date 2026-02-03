'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Zap,
    Timer,
    AlertTriangle,
    CheckCircle2,
    XCircle,
    Trophy
} from 'lucide-react';
import { useResumeStore } from '@/lib/store';
import { useSimulationStore } from '@/lib/store/simulation';

export default function MCQRoundPage() {
    const router = useRouter();
    const { resumeData } = useResumeStore();
    const { updateProgress } = useSimulationStore();

    const [currentIndex, setCurrentIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(30);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [score, setScore] = useState(0);
    const [isRoundOver, setIsRoundOver] = useState(false);

    const [focusWarnings, setFocusWarnings] = useState(0);
    const [streak, setStreak] = useState(0);
    const [usedLifeline5050, setUsedLifeline5050] = useState(false);
    const [hiddenOptions, setHiddenOptions] = useState<number[]>([]);

    // Fallback MCQ Questions for Demo/Practice Mode
    const fallbackMCQs = [
        {
            id: 'demo-1',
            skill: 'JavaScript',
            difficulty: 'Medium',
            question: 'What is the output of: console.log(typeof null)?',
            explanation: 'In JavaScript, typeof null returns "object" due to a historical bug.',
            options: [
                { id: 1, text: '"null"', is_correct: false },
                { id: 2, text: '"object"', is_correct: true },
                { id: 3, text: '"undefined"', is_correct: false },
                { id: 4, text: '"boolean"', is_correct: false }
            ]
        },
        {
            id: 'demo-2',
            skill: 'Data Structures',
            difficulty: 'Easy',
            question: 'What is the time complexity of accessing an element in an array by index?',
            explanation: 'Array access by index is O(1) because arrays use contiguous memory.',
            options: [
                { id: 1, text: 'O(n)', is_correct: false },
                { id: 2, text: 'O(log n)', is_correct: false },
                { id: 3, text: 'O(1)', is_correct: true },
                { id: 4, text: 'O(n²)', is_correct: false }
            ]
        },
        {
            id: 'demo-3',
            skill: 'Algorithms',
            difficulty: 'Medium',
            question: 'Which sorting algorithm has the best average-case time complexity?',
            explanation: 'Merge Sort and Quick Sort both have O(n log n) average case.',
            options: [
                { id: 1, text: 'Bubble Sort', is_correct: false },
                { id: 2, text: 'Selection Sort', is_correct: false },
                { id: 3, text: 'Merge Sort', is_correct: true },
                { id: 4, text: 'Insertion Sort', is_correct: false }
            ]
        }
    ];

    const questions = resumeData?.intelligence_profile?.question_bank?.mcq_set?.length
        ? resumeData.intelligence_profile.question_bank.mcq_set
        : fallbackMCQs;
    const currentQuestion = questions[currentIndex];

    // Feature: Focus Mode Detection
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden && !isRoundOver) {
                setFocusWarnings(prev => prev + 1);
            }
        };
        const handleBlur = () => {
            if (!isRoundOver) setFocusWarnings(prev => prev + 1);
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('blur', handleBlur);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('blur', handleBlur);
        };
    }, [isRoundOver]);

    // Redirect disabled for testing/demo purposes
    // useEffect(() => {
    //     if (!resumeData?.intelligence_profile) {
    //         router.push('/simulation');
    //     }
    // }, [resumeData, router]);

    // Timer Logic
    useEffect(() => {
        if (isAnswered || isRoundOver) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    handleTimeout();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [currentIndex, isAnswered, isRoundOver]);

    const handleTimeout = () => {
        setIsAnswered(true);
        setStreak(0); // Reset streak on timeout
        setTimeout(nextQuestion, 2000);
    };

    const handleSelect = (optionId: number) => {
        if (isAnswered) return;
        setSelectedOption(optionId);
        setIsAnswered(true);

        const is_correct = currentQuestion.options.find(o => o.id === optionId)?.is_correct;
        if (is_correct) {
            setScore(prev => prev + 1);
            setStreak(prev => prev + 1);
        } else {
            setStreak(0);
        }

        setTimeout(nextQuestion, 1500);
    };

    const handleLifeline5050 = () => {
        if (usedLifeline5050 || isAnswered) return;

        const correctOptionId = currentQuestion.options.find(o => o.is_correct)?.id;
        const wrongOptions = currentQuestion.options.filter(o => !o.is_correct).map(o => o.id);

        // Shuffle wrong options and take 2 to hide
        const shuffled = wrongOptions.sort(() => 0.5 - Math.random());
        setHiddenOptions(shuffled.slice(0, 2)); // Hide 2 wrong options assuming 4 total
        setUsedLifeline5050(true);
    };

    const nextQuestion = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setTimeLeft(30);
            setSelectedOption(null);
            setIsAnswered(false);
            setHiddenOptions([]);
        } else {
            finishRound();
        }
    };

    const finishRound = () => {
        setIsRoundOver(true);
        const percentage = Math.round((score / questions.length) * 100);
        updateProgress('mcqTest', percentage);

        setTimeout(() => {
            router.push('/dashboard/simulation/written');
        }, 3000);
    };

    if (!currentQuestion && !isRoundOver) return null;

    if (isRoundOver) {
        return (
            <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center"
                >
                    <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
                    <h1 className="text-4xl font-bold mb-2">Round Complete</h1>
                    <p className="text-slate-400 text-lg">Score: {score} / {questions.length}</p>
                    <p className="text-xs text-slate-600 mt-8 animate-pulse">Initializing Coding Environment...</p>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground overflow-hidden relative">
            {/* Background Ambience */}
            <div className={`absolute inset-0 transition-colors duration-1000 ${streak > 2 ? 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-orange-500/10 via-background to-background'
                : 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-background to-background'
                } z-0`} />

            {focusWarnings > 0 && (
                <div className="absolute top-0 left-0 right-0 z-50 bg-red-500/10 border-b border-red-500/20 text-red-500 text-center py-1 text-xs font-bold uppercase tracking-widest animate-pulse">
                    ⚠️ Focus Lost — Anti-Cheat Active ({focusWarnings})
                </div>
            )}

            <div className="relative z-10 max-w-4xl mx-auto px-6 py-12 flex flex-col h-screen">

                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center border transition-all ${streak > 2 ? 'bg-orange-500 text-white border-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.5)] animate-bounce' : 'bg-background-secondary border-border'
                            }`}>
                            <Zap className={`w-5 h-5 ${streak > 2 ? 'fill-current' : 'text-orange-500'}`} />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg flex items-center gap-2 text-foreground">
                                Rapid Fire
                                {streak > 1 && <span className="text-xs font-bold text-orange-500 px-2 py-0.5 bg-orange-500/10 rounded-full border border-orange-500/20">🔥 {streak} Streak</span>}
                            </h1>
                            <p className="text-xs text-muted-foreground">Question {currentIndex + 1} of {questions.length}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Lifeline: 50/50 */}
                        <button
                            onClick={handleLifeline5050}
                            disabled={usedLifeline5050 || isAnswered}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition-all ${usedLifeline5050
                                ? 'bg-slate-900 border-slate-800 text-slate-600 opacity-50 cursor-not-allowed'
                                : 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400 hover:bg-indigo-500/20'
                                }`}
                        >
                            <span className="font-bold">50:50</span>
                        </button>

                        <div className="relative group">
                            <div className={`text-4xl font-mono font-bold tracking-tighter transition-colors ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-slate-200'
                                }`}>
                                00:{timeLeft.toString().padStart(2, '0')}
                            </div>
                            <p className="text-[10px] text-right text-slate-500 uppercase tracking-widest mt-1">Seconds Remaining</p>
                        </div>
                    </div>
                </div>

                {/* Question Card */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentQuestion.id}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="flex-1 flex flex-col justify-center"
                    >
                        <div className="mb-8">
                            <span className="inline-block px-3 py-1 rounded-full bg-slate-800 text-xs font-medium text-slate-400 mb-4 border border-slate-700">
                                {currentQuestion.skill} • {currentQuestion.difficulty}
                            </span>
                            <h2 className="text-3xl md:text-4xl font-light leading-tight">
                                {currentQuestion.question}
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {currentQuestion.options.map((option) => {
                                const isHidden = hiddenOptions.includes(option.id);
                                const isSelected = selectedOption === option.id;
                                const is_correct = option.is_correct;

                                // Determine styling state
                                let statusClasses = "bg-background-secondary border-border hover:bg-background-secondary/80 hover:border-primary/50";
                                if (isAnswered) {
                                    if (isSelected && is_correct) statusClasses = "bg-emerald-500/10 border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.2)]";
                                    else if (isSelected && !is_correct) statusClasses = "bg-red-500/10 border-red-500";
                                    else if (is_correct) statusClasses = "bg-emerald-500/5 border-emerald-500/50 opacity-50"; // Show correct answer if missed
                                    else statusClasses = "opacity-30 grayscale";
                                }

                                if (isHidden) {
                                    return (
                                        <div key={option.id} className="p-6 rounded-xl border border-transparent bg-background-secondary opacity-20 flex items-center justify-center">
                                            <span className="text-muted-foreground text-sm font-mono">–</span>
                                        </div>
                                    );
                                }

                                return (
                                    <button
                                        key={option.id}
                                        onClick={() => handleSelect(option.id)}
                                        disabled={isAnswered}
                                        className={`nav-button group relative p-6 rounded-xl border-2 text-left transition-all duration-300 ${statusClasses}`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className={`text-lg transition-colors ${isSelected && is_correct ? 'text-emerald-500 font-bold' : 'text-foreground'}`}>
                                                {option.text}
                                            </span>
                                            {isAnswered && isSelected && (
                                                is_correct ? <CheckCircle2 className="w-6 h-6 text-emerald-500" /> : <XCircle className="w-6 h-6 text-red-500" />
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Explanation Toast (if missed) */}
                        {isAnswered && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-6 p-4 bg-slate-900/80 rounded-lg border border-slate-800"
                            >
                                <p className="text-sm text-slate-400"><span className="text-slate-200 font-semibold">Insight:</span> {currentQuestion.explanation}</p>
                            </motion.div>
                        )}

                    </motion.div>
                </AnimatePresence>

                {/* Progress Bar background */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-900">
                    <motion.div
                        className="h-full bg-orange-500"
                        initial={{ width: "0%" }}
                        animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
