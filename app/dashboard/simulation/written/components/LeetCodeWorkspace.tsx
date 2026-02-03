'use client';

import React, { useState } from 'react';
import { MoreVertical } from 'lucide-react';
import * as ResizablePanels from 'react-resizable-panels';

// Safe import handling for CJS/ESM interop
// @ts-ignore - Handle potential default export variation
const Panel = ResizablePanels.Panel ?? ResizablePanels.default?.Panel;
// @ts-ignore
const PanelGroup = ResizablePanels.PanelGroup ?? ResizablePanels.Group ?? ResizablePanels.default?.PanelGroup ?? ResizablePanels.default?.Group;
// @ts-ignore
const PanelResizeHandle = ResizablePanels.PanelResizeHandle ?? ResizablePanels.Separator ?? ResizablePanels.default?.PanelResizeHandle ?? ResizablePanels.default?.Separator;
import { ProblemDescription } from './panels/ProblemDescription';
import { CodeEditor } from './panels/CodeEditor';
import { TestPanel } from './panels/TestPanel';
import { LeaderboardModal } from './panels/LeaderboardModal';

interface LeetCodeWorkspaceProps {
    currentQuestion: any;
    answers: Record<string, string>;
    setAnswers: React.Dispatch<React.SetStateAction<Record<string, string>>>;
    selectedLanguage: string;
    setSelectedLanguage: (l: string) => void;
    handleRunCode: () => void;
    isRunningCode: boolean;
    consoleOutput: string | null;
    submissionHistory: Record<string, Array<{ timestamp: number, status: string, runtime: string, code: string }>>;
}

export function LeetCodeWorkspace({
    currentQuestion,
    answers,
    setAnswers,
    selectedLanguage,
    setSelectedLanguage,
    handleRunCode,
    isRunningCode,
    consoleOutput,
    submissionHistory
}: LeetCodeWorkspaceProps) {

    const [showLeaderboard, setShowLeaderboard] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const handleRestoreCode = (code: string) => {
        setAnswers(prev => ({
            ...prev,
            [currentQuestion.id]: code
        }));
    };

    const handleReset = () => {
        if (currentQuestion.starterCode) {
            setAnswers(prev => ({
                ...prev,
                [currentQuestion.id]: currentQuestion.starterCode!
            }));
        } else {
            // Fallback reset if no starter code
            setAnswers(prev => ({
                ...prev,
                [currentQuestion.id]: ''
            }));
        }
    };

    return (
        <div className="flex-1 bg-black text-slate-300 font-sans h-[calc(100vh-64px)] overflow-hidden relative">
            {showLeaderboard && <LeaderboardModal onClose={() => setShowLeaderboard(false)} />}

            {!sidebarOpen && (
                <button
                    onClick={() => setSidebarOpen(true)}
                    className="absolute left-0 top-16 z-50 bg-indigo-600 text-white border-y border-r border-indigo-400 p-2 rounded-r shadow-lg hover:bg-indigo-500 transition-all transform hover:translate-x-1"
                    title="Expand Problem Panel"
                >
                    <MoreVertical className="w-5 h-5" />
                </button>
            )}

            <PanelGroup orientation="horizontal" className="h-full border-t border-white/10">
                {/* Left Panel: Problem Description */}
                {sidebarOpen && (
                    <Panel
                        defaultSize={40}
                        minSize={20}
                        className="relative"
                        id="sidebar-v3"
                        collapsible={false}
                    >
                        <div className="h-full flex flex-col relative border-r border-white/10">
                            <button
                                onClick={() => setSidebarOpen(false)}
                                className="absolute right-2 top-2 z-10 text-slate-500 hover:text-white bg-[#1e1e1e]/50 hover:bg-[#1e1e1e] rounded p-1"
                                title="Hide Problem Module"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                            </button>
                            <ProblemDescription
                                currentQuestion={currentQuestion}
                                history={submissionHistory[currentQuestion.id] || []}
                                onRestoreCode={handleRestoreCode}
                                onShowLeaderboard={() => setShowLeaderboard(true)}
                            />
                        </div>
                    </Panel>
                )}

                {sidebarOpen && (
                    <PanelResizeHandle className="w-1.5 bg-[#121212] hover:bg-indigo-500 transition-colors cursor-col-resize flex items-center justify-center group focus:outline-none">
                        <div className="h-8 w-0.5 bg-slate-700/50 rounded-full group-hover:bg-white transition-colors" />
                    </PanelResizeHandle>
                )}

                {/* Right Panel: Editor + Results */}
                <Panel defaultSize={sidebarOpen ? 60 : 100} id="editor-main-v3">
                    <PanelGroup orientation="vertical" id="right-group">
                        {/* Code Editor */}
                        <Panel defaultSize={60} minSize={30} id="code-editor">
                            <div className="h-full border-b border-white/10">
                                <CodeEditor
                                    selectedLanguage={selectedLanguage}
                                    setSelectedLanguage={setSelectedLanguage}
                                    currentQuestionId={currentQuestion.id}
                                    answers={answers}
                                    setAnswers={setAnswers}
                                    onReset={handleReset}
                                />
                            </div>
                        </Panel>

                        <PanelResizeHandle className="h-1.5 bg-[#121212] hover:bg-indigo-500 transition-colors cursor-row-resize flex items-center justify-center group focus:outline-none">
                            <div className="w-8 h-0.5 bg-slate-700/50 rounded-full group-hover:bg-white transition-colors" />
                        </PanelResizeHandle>

                        {/* Test Panel */}
                        <Panel defaultSize={40} minSize={20} id="test-panel">
                            <div className="h-full bg-black">
                                <TestPanel
                                    consoleOutput={consoleOutput}
                                    isRunningCode={isRunningCode}
                                    handleRunCode={handleRunCode}
                                    initialTestCases={currentQuestion.testCases}
                                    history={submissionHistory[currentQuestion.id] || []}
                                />
                            </div>
                        </Panel>
                    </PanelGroup>
                </Panel>
            </PanelGroup>
        </div>
    );
}
