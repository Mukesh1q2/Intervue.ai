import { motion, AnimatePresence } from 'framer-motion';

import {
    CheckCircle2,
    FileText,
    Play,
    Terminal,
    Loader2,
    AlertCircle,
    EyeOff
} from 'lucide-react';
import Editor from '@monaco-editor/react';

// Props Interface
interface SimpleWorkspaceProps {
    questions: any[];
    currentQuestionIndex: number;
    setCurrentQuestionIndex: (idx: number) => void;
    answers: Record<string, string>;
    setAnswers: React.Dispatch<React.SetStateAction<Record<string, string>>>;
    selectedCategory: string;
    setSelectedCategory: (cat: string) => void;
    saveStatus: 'saved' | 'saving' | null;
    timeSpent: Record<string, number>;
    currentQuestion: any;
    formatTime: (s: number) => string;
    focusWarnings: number;
    isSidebarOpen: boolean;
    setIsSidebarOpen: (v: boolean) => void;
    isFullScreen: boolean;
    toggleFullScreen: () => void;
    selectedLanguage: string;
    setSelectedLanguage: (l: string) => void;
    handleRunCode: () => void;
    isRunningCode: boolean;
    isConsoleOpen: boolean;
    setIsConsoleOpen: (v: boolean) => void;
    consoleOutput: string | null;
    wordCount: number;
    handleClearAnswer: () => void;
    handlePrev: () => void;
    handleNext: () => void;
    LEETCODE_CATEGORIES: string[];
}

export function SimpleWorkspace({
    questions,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    answers,
    setAnswers,
    selectedCategory,
    setSelectedCategory,
    saveStatus,
    timeSpent,
    currentQuestion,
    formatTime,
    focusWarnings,
    isSidebarOpen,
    setIsSidebarOpen,
    isFullScreen,
    toggleFullScreen,
    selectedLanguage,
    setSelectedLanguage,
    handleRunCode,
    isRunningCode,
    isConsoleOpen,
    setIsConsoleOpen,
    consoleOutput,
    wordCount,
    handleClearAnswer,
    handlePrev,
    handleNext,
    LEETCODE_CATEGORIES
}: SimpleWorkspaceProps) {

    return (
        <div className="flex-1 flex overflow-hidden relative">
            {/* Left: Question List & Current Context */}
            <div className={`
                absolute inset-y-0 left-0 bg-slate-900 border-r border-white/10 z-10 transition-transform duration-300 md:relative md:translate-x-0 w-64 md:w-1/3 flex flex-col p-4 md:p-6
                ${isSidebarOpen && !isFullScreen ? 'translate-x-0 shadow-2xl md:shadow-none' : '-translate-x-full'}
                ${isFullScreen ? 'hidden md:hidden' : ''}
            `}>
                <div className="mb-8">
                    {/* Category Selector */}
                    <div className="mb-6">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Question Set</label>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="w-full bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                        >
                            <option value="Resume">Resume Based (Personalized)</option>
                            <optgroup label="LeetCode Practice">
                                {LEETCODE_CATEGORIES.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </optgroup>
                        </select>
                    </div>

                    <h2 className="text-lg font-medium mb-4 flex justify-between items-center">
                        Questions
                        {saveStatus === 'saved' && <span className="text-xs text-emerald-500 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Saved</span>}
                        {saveStatus === 'saving' && <span className="text-xs text-slate-500 animate-pulse">Saving...</span>}
                    </h2>
                    <div className="space-y-2">
                        <div className="flex justify-between text-[10px] text-slate-500 mb-2 px-1">
                            <span>STATUS</span>
                            <span>TIME SPENT</span>
                        </div>
                        {questions.map((q, idx) => (
                            <button
                                key={q.id}
                                onClick={() => setCurrentQuestionIndex(idx)}
                                className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${currentQuestionIndex === idx
                                    ? 'bg-indigo-500/20 border-indigo-500/50 shadow-lg shadow-indigo-500/10'
                                    : 'bg-slate-800/30 border-white/5 hover:bg-slate-800/50'
                                    }`}
                            >
                                <div className="flex items-start gap-3">
                                    <div className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center text-xs border ${(answers[q.id] || '').length > 10
                                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                                        : currentQuestionIndex === idx
                                            ? 'bg-indigo-500 text-white border-transparent'
                                            : 'border-slate-600 text-slate-400'
                                        }`}>
                                        {(answers[q.id] || '').length > 10 ? <CheckCircle2 className="w-3 h-3" /> : idx + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start">
                                            <p className={`text-sm font-medium truncat ${currentQuestionIndex === idx ? 'text-white' : 'text-slate-400'}`}>
                                                {q.topic}
                                            </p>
                                            {timeSpent[q.id] && (
                                                <span className="text-[10px] font-mono text-slate-500 ml-2">
                                                    {formatTime(timeSpent[q.id])}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-500 mt-1 line-clamp-1">{q.question}</p>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Shortcuts Legend */}
                <div className="mt-auto space-y-4">
                    <div className="p-4 bg-indigo-900/10 border border-indigo-500/20 rounded-xl">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-indigo-400 shrink-0" />
                            <div className="space-y-2">
                                <p className="text-sm text-indigo-200 font-medium">Evaluation Criteria</p>
                                <ul className="text-xs text-indigo-300/80 space-y-1 list-disc pl-4">
                                    {currentQuestion.evaluation_criteria.map((criteria: string, i: number) => (
                                        <li key={i}>{criteria}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="text-[10px] text-slate-600 flex justify-between px-2">
                        <span>Ctrl + Arrows to Navigate</span>
                        <span>Auto-Save Enabled</span>
                    </div>
                </div>


                {focusWarnings > 0 && (
                    <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
                        <EyeOff className="w-4 h-4 text-red-400" />
                        <p className="text-xs text-red-300">Focus lost {focusWarnings} times.</p>
                    </div>
                )}
            </div>

            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && !isFullScreen && (
                <div
                    className="fixed inset-0 bg-black/50 z-0 md:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Right: Answer Area */}
            <div className={`
                flex-1 bg-slate-950 p-4 md:p-8 flex flex-col transition-all duration-300
                ${isFullScreen ? 'fixed inset-0 z-50 p-6' : ''}
            `}>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentQuestion.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="flex-1 flex flex-col"
                    >
                        <div className="mb-4 md:mb-6 flex justify-between items-start">
                            <div>
                                <span className="text-sm font-mono text-indigo-400 mb-2 block">QUESTION {currentQuestionIndex + 1} OF {questions.length}</span>
                                <h2 className="text-xl md:text-2xl font-light text-white leading-relaxed">
                                    {currentQuestion.question}
                                </h2>
                            </div>
                            <div className="flex gap-2 items-center">
                                <select
                                    value={selectedLanguage}
                                    onChange={(e) => setSelectedLanguage(e.target.value)}
                                    className="bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                                >
                                    <option value="javascript">JavaScript</option>
                                    <option value="python">Python</option>
                                    <option value="java">Java</option>
                                    <option value="cpp">C++</option>
                                    <option value="typescript">TypeScript</option>
                                </select>
                                <button
                                    onClick={handleRunCode}
                                    disabled={isRunningCode}
                                    className="btn-secondary px-3 py-2 text-xs flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border-emerald-500/50 hover:bg-emerald-500/20 rounded-lg border transition-colors"
                                >
                                    {isRunningCode ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3 fill-current" />}
                                    Run Code
                                </button>
                                <button
                                    onClick={toggleFullScreen}
                                    className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors border border-white/5"
                                    title={isFullScreen ? "Exit Full Screen" : "Enter Full Screen"}
                                >
                                    {isFullScreen ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" /></svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 relative group border border-white/10 rounded-xl overflow-hidden bg-[#1e1e1e] flex flex-col shadow-inner">
                            <div className="flex-1">
                                <Editor
                                    height="100%"
                                    language={selectedLanguage}
                                    theme="vs-dark"
                                    value={answers[currentQuestion.id] || ''}
                                    onChange={(value) => setAnswers(prev => ({ ...prev, [currentQuestion.id]: value || '' }))}
                                    options={{
                                        minimap: { enabled: false },
                                        fontSize: 16,
                                        padding: { top: 20, bottom: 20 },
                                        scrollBeyondLastLine: false,
                                        wordWrap: 'on',
                                        contextmenu: false,
                                        fontFamily: "'JetBrains Mono', 'Fira Code', 'Menlo', 'Monaco', 'Courier New', monospace",
                                    }}
                                />
                            </div>

                            {/* Console Output Panel */}
                            <AnimatePresence>
                                {isConsoleOpen && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="bg-slate-900 border-t border-white/10 flex flex-col max-h-[40%]"
                                    >
                                        <div className="flex items-center justify-between px-4 py-2 bg-slate-800/50 border-b border-white/5">
                                            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                                                <Terminal className="w-3 h-3" />
                                                CONSOLE OUTPUT
                                            </div>
                                            <button
                                                onClick={() => setIsConsoleOpen(false)}
                                                className="text-slate-500 hover:text-white"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                            </button>
                                        </div>
                                        <div className="p-4 font-mono text-xs md:text-sm overflow-y-auto max-h-48 text-slate-300 whitespace-pre-wrap">
                                            {isRunningCode ? (
                                                <span className="flex items-center gap-2 text-indigo-400">
                                                    <Loader2 className="w-3 h-3 animate-spin" /> Executing {selectedLanguage}...
                                                </span>
                                            ) : consoleOutput ? (
                                                <span className={consoleOutput.startsWith('Error') || consoleOutput.startsWith('System Error') ? 'text-red-400' : 'text-emerald-400'}>
                                                    {consoleOutput}
                                                </span>
                                            ) : (
                                                <span className="text-slate-600 italic">// Output will appear here...</span>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>


                            {/* Status Bar */}
                            <div className="h-8 bg-[#2d2d2d] border-t border-white/5 flex items-center justify-between px-4 text-xs text-slate-400 select-none">
                                <div className="flex items-center gap-4">
                                    <span className="flex items-center gap-1.5">
                                        <FileText className="w-3 h-3" />
                                        markdown
                                    </span>
                                    <span className={`${wordCount < 50 ? 'text-amber-500' : 'text-emerald-500'}`}>
                                        {wordCount} words
                                    </span>
                                </div>
                                <div className="flex items-center gap-4">
                                    {saveStatus === 'saved' ? 'Saved locally' : ''}
                                    <button
                                        onClick={handleClearAnswer}
                                        className="hover:text-red-400 transition-colors flex items-center gap-1"
                                        title="Clear Answer"
                                    >
                                        <span className="w-3 h-3 block border border-current rounded-sm flex items-center justify-center text-[8px]">×</span>
                                        Clear
                                    </button>
                                </div>
                            </div>
                        </div>

                        {!isFullScreen && (
                            <div className="mt-6 flex justify-between items-center">
                                <button
                                    onClick={handlePrev}
                                    disabled={currentQuestionIndex === 0}
                                    className="px-6 py-2 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
                                >
                                    Previous
                                </button>

                                {currentQuestionIndex < questions.length - 1 ? (
                                    <button
                                        onClick={handleNext}
                                        className="btn-secondary px-6 py-2"
                                    >
                                        Next Question
                                    </button>
                                ) : (
                                    <div className="text-slate-500 text-sm">Last Question</div>
                                )}
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
