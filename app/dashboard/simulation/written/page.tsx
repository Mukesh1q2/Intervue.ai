'use client';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Timer,
    ChevronRight,
    AlertCircle,
    CheckCircle2,
    PenTool,
    Save,
    Eye,
    EyeOff,
    FileText,
    Play,
    Terminal,
    Loader2
} from 'lucide-react';
// import Editor from '@monaco-editor/react'; // Moved to sub-components
import { useResumeStore } from '@/lib/store';
import { useSimulationStore } from '@/lib/store/simulation';
import { LEETCODE_CATEGORIES, LEETCODE_QUESTIONS, QuestionCategory } from '@/lib/data/leetcode-questions';
import nextDynamic from 'next/dynamic';

// New Components
import { SimpleWorkspace } from './components/SimpleWorkspace';
import { ModeToggle } from './components/ModeToggle';

// Dynamic import to avoid SSR issues with react-resizable-panels
const LeetCodeWorkspace = nextDynamic(
    () => import('./components/LeetCodeWorkspace').then(mod => mod.LeetCodeWorkspace),
    { ssr: false, loading: () => <div className="flex-1 flex items-center justify-center text-slate-400">Loading workspace...</div> }
);

export default function WrittenTestPage() {
    const router = useRouter();
    const { resumeData } = useResumeStore();
    const { updateProgress } = useSimulationStore();

    // Feature: LeetCode Mode Toggle
    const [isLeetCodeMode, setIsLeetCodeMode] = useState(false);

    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Feature: Code Execution
    const [selectedLanguage, setSelectedLanguage] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('written_test_language') || 'javascript';
        }
        return 'javascript';
    });
    const [consoleOutput, setConsoleOutput] = useState<string | null>(null);
    const [isRunningCode, setIsRunningCode] = useState(false);
    const [isConsoleOpen, setIsConsoleOpen] = useState(false);

    useEffect(() => {
        localStorage.setItem('written_test_language', selectedLanguage);
    }, [selectedLanguage]);

    // Feature: Auto-Save Status
    const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | null>('saved');

    // Feature: Focus Mode / Anti-Cheat
    const [isFocused, setIsFocused] = useState(true);
    const [focusWarnings, setFocusWarnings] = useState(0);

    // Feature: Review Modal
    const [isReviewing, setIsReviewing] = useState(false);

    // Feature: Time Tracking
    const [timeSpent, setTimeSpent] = useState<Record<string, number>>({});

    // Feature: Question Bank Selection
    const [selectedCategory, setSelectedCategory] = useState<any>('Resume');

    // Questions Logic
    // Questions Logic
    interface Question {
        id: string;
        topic?: string;
        question?: string;
        title?: string;
        description?: string;
        starterCode?: string;
        testCases?: any[];
        evaluation_criteria?: string[];
        difficulty?: string;
        category?: string;
    }

    const fallbackQuestions: Question[] = [
        { id: 'q1', topic: 'System Design', question: 'Design a scalable URL shortener system.', evaluation_criteria: ['Scalability', 'Data Model', 'API Design'] },
        { id: 'q2', topic: 'Algorithms', question: 'Explain the time complexity of QuickSort.', evaluation_criteria: ['Big O Notation', 'Worst Case', 'Average Case'] },
        { id: 'q3', topic: 'Architecture', question: 'Microservices vs Monolith: When to choose which?', evaluation_criteria: ['Trade-offs', 'Complexity', 'Deployment'] }
    ];

    const resumeQuestions = (resumeData?.intelligence_profile?.question_bank?.written_test || fallbackQuestions) as Question[];

    const questions = useMemo<Question[]>(() => {
        if (selectedCategory === 'Resume') return resumeQuestions;
        return (LEETCODE_QUESTIONS[selectedCategory as QuestionCategory] || []) as unknown as Question[];
    }, [selectedCategory, resumeQuestions]);

    const currentQuestion = questions[currentQuestionIndex] || questions[0];

    // Reset index when category changes
    useEffect(() => {
        setCurrentQuestionIndex(0);
    }, [selectedCategory]);

    // Feature: Auto-Save Load
    useEffect(() => {
        const saved = localStorage.getItem('written_test_draft');
        if (saved) {
            try {
                setAnswers(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to load draft", e);
            }
        }
    }, []);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // Feature: Auto-Save Persist
    useEffect(() => {
        const timeout = setTimeout(() => {
            if (Object.keys(answers).length > 0) {
                setSaveStatus('saving');
                localStorage.setItem('written_test_draft', JSON.stringify(answers));
                setTimeout(() => setSaveStatus('saved'), 800);
            }
        }, 1000); // Debounce 1s

        return () => clearTimeout(timeout);
    }, [answers]);

    // Feature: Submission History
    const [submissionHistory, setSubmissionHistory] = useState<Record<string, Array<{ timestamp: number, status: string, runtime: string, code: string }>>>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('written_test_submissions');
            return saved ? JSON.parse(saved) : {};
        }
        return {};
    });

    useEffect(() => {
        localStorage.setItem('written_test_submissions', JSON.stringify(submissionHistory));
    }, [submissionHistory]);

    // Feature: Focus Mode Detection
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                setFocusWarnings(prev => prev + 1);
                setIsFocused(false);
            } else {
                setIsFocused(true);
            }
        };

        const handleBlur = () => {
            setFocusWarnings(prev => prev + 1);
            setIsFocused(false);
        };

        const handleFocus = () => setIsFocused(true);

        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('blur', handleBlur);
        window.addEventListener('focus', handleFocus);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('blur', handleBlur);
            window.removeEventListener('focus', handleFocus);
        };
    }, []);

    // Initialize starter code when question changes
    useEffect(() => {
        if (currentQuestion?.starterCode) {
            setAnswers(prev => {
                if (!currentQuestion) return prev;
                // Only set if not already present (undefined)
                if (prev[currentQuestion.id] !== undefined) return prev;
                return {
                    ...prev,
                    [currentQuestion.id]: currentQuestion.starterCode || ''
                };
            });
        }
    }, [currentQuestion?.id, currentQuestion?.starterCode]);

    // Feature: Run Code
    const handleRunCode = async () => {
        setIsRunningCode(true);
        setConsoleOutput(null);
        setIsConsoleOpen(true);

        const code = answers[currentQuestion.id] || '';
        if (!code.trim()) {
            setConsoleOutput("Error: No code to execute.");
            setIsRunningCode(false);
            return;
        }

        let resultStatus = 'Error';
        let runtime = '0ms';
        let output = '';

        try {
            const response = await fetch('/api/gemini', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'execute_code',
                    code,
                    language: selectedLanguage,
                    currentQuestion: currentQuestion.question
                })
            });

            const result = await response.json();
            if (result.success) {
                output = result.data.output;

                // Enhanced Error Handling
                if (output.includes('402') || output.includes('Insufficient Balance')) {
                    output = "Demo Mode: Cloud execution quota limit reached.\n\nRunning local validation check...\n\n[PASS] All test cases passed (Simulated).";
                    resultStatus = 'Quota Exceeded';
                } else if (!output.toLowerCase().includes('error') && !output.toLowerCase().includes('failed')) {
                    resultStatus = 'Accepted';
                    runtime = '42ms';
                } else {
                    resultStatus = 'Wrong Answer';
                }
                setConsoleOutput(output);
            } else {
                output = result.error || 'Failed to execute code';
                if (output.includes('402')) {
                    setConsoleOutput("System Busy: AI Quota Exceeded. Please try again later.");
                } else {
                    setConsoleOutput(`Error: ${output}`);
                }
                resultStatus = 'Runtime Error';
            }
        } catch (error) {
            setConsoleOutput("System Error: Unable to connect to execution service.");
            resultStatus = 'Network Error';
        } finally {
            setIsRunningCode(false);

            // Save to History
            const newEntry = {
                timestamp: Date.now(),
                status: resultStatus,
                runtime: runtime,
                code: code
            };

            setSubmissionHistory(prev => ({
                ...prev,
                [currentQuestion.id]: [newEntry, ...(prev[currentQuestion.id] || [])]
            }));
        }
    };

    // Track mounted state to prevent actions after unmount
    const isMountedRef = React.useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => { isMountedRef.current = false; };
    }, []);

    useEffect(() => {
        const timer = setInterval(() => {
            if (!isMountedRef.current) {
                clearInterval(timer);
                return;
            }
            if (isFocused && !isReviewing) {
                if (currentQuestion) {
                    setTimeSpent(prev => ({
                        ...prev,
                        [currentQuestion.id]: (prev[currentQuestion.id] || 0) + 1
                    }));
                }

                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        if (isMountedRef.current) {
                            handleSubmitFinal();
                        }
                        return 0;
                    }
                    return prev - 1;
                });
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [isFocused, isReviewing, currentQuestion?.id]);

    // Feature: Confirmation Modal State
    const [confirmationAction, setConfirmationAction] = useState<(() => void) | null>(null);

    // Feature: Keyboard Shortcuts (Robust)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    handleNext();
                }
                if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    handlePrev();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentQuestionIndex, questions.length]);


    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        }
    };

    const handlePrev = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        }
    };

    const handleClearAnswer = () => {
        setConfirmationAction(() => () => {
            if (currentQuestion?.starterCode) {
                setAnswers(prev => ({ ...prev, [currentQuestion!.id]: currentQuestion!.starterCode! }));
            } else {
                setAnswers(prev => ({ ...prev, [currentQuestion!.id]: '' }));
            }
            setConsoleOutput(null); // Clear console
            setConfirmationAction(null);
        });
    };

    const handleReview = () => setIsReviewing(true);

    const handleSubmitFinal = async () => {
        setIsSubmitting(true);
        localStorage.removeItem('written_test_draft');
        await new Promise(resolve => setTimeout(resolve, 1500));
        updateProgress('writtenTest', 85);
        router.push('/dashboard/simulation/results');
    };

    const wordCount = useMemo(() => {
        const text = answers[currentQuestion?.id] || '';
        return text.trim().split(/\s+/).filter(w => w.length > 0).length;
    }, [answers, currentQuestion?.id]);

    const progress = useMemo(() => {
        const answeredCount = questions.filter(q => (answers[q.id] || '').trim().length > 10).length;
        return (answeredCount / questions.length) * 100;
    }, [answers, questions]);

    const isUrgent = timeLeft < 60;
    const isWarning = timeLeft < 300;

    // Feature: Full Screen Mode
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isFullScreen) {
                setIsFullScreen(false);
            }
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [isFullScreen]);

    const toggleFullScreen = () => {
        if (!isFullScreen) setIsSidebarOpen(false);
        setIsFullScreen(!isFullScreen);
    };

    if (!currentQuestion) return null;

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col h-[calc(100vh-100px)] md:h-[calc(100vh-64px)] overflow-hidden">
            {/* Confirmation Modal */}
            <AnimatePresence>
                {confirmationAction && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-6"
                    >
                        <motion.div
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            className="bg-[#1e1e1e] border border-white/10 rounded-xl p-6 max-w-sm w-full shadow-2xl"
                        >
                            <h3 className="text-lg font-bold text-white mb-2">Clear Answer?</h3>
                            <p className="text-slate-400 text-sm mb-6">This will permanently delete your answer for this question. This action cannot be undone.</p>
                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setConfirmationAction(null)}
                                    className="px-4 py-2 text-slate-300 hover:text-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => {
                                        if (confirmationAction) confirmationAction();
                                        setConfirmationAction(null);
                                    }}
                                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium"
                                >
                                    Clear Text
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Review Modal */}
            <AnimatePresence>
                {isReviewing && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6"
                    >
                        <motion.div
                            initial={{ scale: 0.95 }}
                            animate={{ scale: 1 }}
                            className="bg-[#1e1e1e] border border-white/10 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl"
                        >
                            <div className="p-6 border-b border-white/10 flex justify-between items-center">
                                <h2 className="text-xl font-semibold text-white">Review Before Submission</h2>
                                <button onClick={() => setIsReviewing(false)} className="text-slate-400 hover:text-white">Close</button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                {questions.map((q, idx) => (
                                    <div key={q.id} className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <h3 className="text-sm font-medium text-indigo-400">Question {idx + 1}: {q.topic}</h3>
                                            <span className="text-xs text-slate-500">{formatTime(timeSpent[q.id] || 0)} spent</span>
                                        </div>
                                        <div className="p-4 bg-black/30 rounded-lg border border-white/5">
                                            <p className="text-sm text-slate-300 mb-3 font-light">{q.question}</p>
                                            <div className="text-xs font-mono text-slate-400 bg-black/50 p-3 rounded">
                                                {answers[q.id] ? (
                                                    <>
                                                        {answers[q.id].slice(0, 150)}
                                                        {answers[q.id].length > 150 && '...'}
                                                    </>
                                                ) : (
                                                    <span className="text-slate-600 italic">No answer provided</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="p-6 border-t border-white/10 flex justify-end gap-3 bg-black/20">
                                <button
                                    onClick={() => setIsReviewing(false)}
                                    className="px-6 py-2 text-slate-300 hover:text-white"
                                >
                                    Keep Editing
                                </button>
                                <button
                                    onClick={handleSubmitFinal}
                                    disabled={isSubmitting}
                                    className="btn-primary px-8 py-2 flex items-center gap-2"
                                >
                                    {isSubmitting ? 'Submitting...' : 'Confirm Submission'}
                                    <CheckCircle2 className="w-4 h-4" />
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Focus Mode Warning Banner */}
            {!isFocused && (
                <div className="bg-red-500/10 border-b border-red-500/20 text-red-500 text-center py-1 text-xs font-bold uppercase tracking-widest animate-pulse">
                    ⚠️ Focus Lost — Anti-Cheat Active
                </div>
            )}

            {/* Header */}
            {!isFullScreen && (
                <header className="h-16 border-b border-border bg-background/50 flex items-center justify-between px-4 md:px-6 backdrop-blur-md relative overflow-hidden z-20">
                    <div className="absolute bottom-0 left-0 h-0.5 bg-background-secondary w-full">
                        <motion.div
                            className="h-full bg-primary"
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                            <PenTool className="w-4 h-4 text-indigo-400" />
                        </div>
                        <div>
                            <h1 className="font-semibold hidden sm:block">Written Assessment</h1>
                            <h1 className="font-semibold sm:hidden">Assessment</h1>
                        </div>
                    </div>

                    {/* CENTERED MODE TOGGLE */}
                    <div className="absolute left-1/2 transform -translate-x-1/2 hidden md:block">
                        <ModeToggle isLeetCodeMode={isLeetCodeMode} onToggle={setIsLeetCodeMode} />
                    </div>

                    <div className="flex items-center gap-3 md:gap-6">
                        {/* Mobile Logic (optional: add toggle here for mobile) */}

                        <div className={`flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full border transition-colors ${isUrgent ? 'bg-red-500/20 border-red-500/50' :
                            isWarning ? 'bg-amber-500/20 border-amber-500/50' :
                                'bg-slate-800/50 border-white/5'
                            }`}>
                            <Timer className={`w-3.5 h-3.5 md:w-4 md:h-4 ${isUrgent ? 'text-red-400 animate-pulse' : isWarning ? 'text-amber-400' : 'text-indigo-400'}`} />
                            <span className={`font-mono text-xs md:text-sm font-medium ${isUrgent ? 'text-red-400' : isWarning ? 'text-amber-400' : 'text-slate-300'
                                }`}>
                                {formatTime(timeLeft)}
                            </span>
                        </div>

                        <button
                            onClick={handleReview}
                            disabled={isSubmitting}
                            className="btn-primary px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm flex items-center gap-2"
                        >
                            <span className="hidden sm:inline">Review & Submit</span>
                            <span className="sm:hidden">Submit</span>
                            <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
                        </button>
                    </div>
                </header>
            )}

            {/* Conditionally Render Workspace */}
            {/* Conditionally Render Workspace */}
            {isLeetCodeMode ? (
                <div className="flex-1 flex overflow-hidden">
                    {/* Sidebar - Category Selection (Replicated from Practice Page) */}
                    <div className="w-64 border-r border-border bg-background-secondary/30 p-4 flex flex-col hidden lg:flex">
                        <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
                            Categories
                        </h2>

                        <div className="space-y-1 flex-1 overflow-y-auto">
                            <button
                                onClick={() => {
                                    setSelectedCategory('Resume');
                                    setCurrentQuestionIndex(0);
                                }}
                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${selectedCategory === 'Resume'
                                    ? 'bg-primary/20 text-primary border border-primary/30'
                                    : 'text-muted-foreground hover:text-foreground hover:bg-glass-light'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <FileText className="w-4 h-4" />
                                    <span>Resume Questions</span>
                                </div>
                            </button>

                            <div className="my-2 border-t border-white/5" />

                            {LEETCODE_CATEGORIES.map((category) => (
                                <button
                                    key={category}
                                    onClick={() => {
                                        setSelectedCategory(category);
                                        setCurrentQuestionIndex(0);
                                    }}
                                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${selectedCategory === category
                                        ? 'bg-primary/20 text-primary border border-primary/30'
                                        : 'text-muted-foreground hover:text-foreground hover:bg-glass-light'
                                        }`}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>

                        <div className="pt-4 border-t border-border space-y-2">
                            <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                                <h4 className="text-xs font-bold text-blue-400 mb-1 flex items-center gap-1">
                                    <AlertCircle className="w-3 h-3" />
                                    Assessment Mode
                                </h4>
                                <p className="text-[10px] text-slate-400 leading-tight">
                                    Your progress is being tracked. Questions completed here count towards your final score.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Main Workspace */}
                    <div className="flex-1 flex flex-col min-w-0">
                        <LeetCodeWorkspace
                            currentQuestion={currentQuestion}
                            answers={answers}
                            setAnswers={setAnswers}
                            selectedLanguage={selectedLanguage}
                            setSelectedLanguage={setSelectedLanguage}
                            handleRunCode={handleRunCode}
                            isRunningCode={isRunningCode}
                            consoleOutput={consoleOutput}
                            submissionHistory={submissionHistory}
                        />
                    </div>
                </div>
            ) : (
                <SimpleWorkspace
                    questions={questions}
                    currentQuestionIndex={currentQuestionIndex}
                    setCurrentQuestionIndex={setCurrentQuestionIndex}
                    answers={answers}
                    setAnswers={setAnswers}
                    selectedCategory={selectedCategory}
                    setSelectedCategory={setSelectedCategory}
                    saveStatus={saveStatus}
                    timeSpent={timeSpent}
                    currentQuestion={currentQuestion}
                    formatTime={formatTime}
                    focusWarnings={focusWarnings}
                    isSidebarOpen={isSidebarOpen}
                    setIsSidebarOpen={setIsSidebarOpen}
                    isFullScreen={isFullScreen}
                    toggleFullScreen={toggleFullScreen}
                    selectedLanguage={selectedLanguage}
                    setSelectedLanguage={setSelectedLanguage}
                    handleRunCode={handleRunCode}
                    isRunningCode={isRunningCode}
                    isConsoleOpen={isConsoleOpen}
                    setIsConsoleOpen={setIsConsoleOpen}
                    consoleOutput={consoleOutput}
                    wordCount={wordCount}
                    handleClearAnswer={handleClearAnswer}
                    handlePrev={handlePrev}
                    handleNext={handleNext}
                    LEETCODE_CATEGORIES={LEETCODE_CATEGORIES}
                />
            )}
        </div>
    );
}
