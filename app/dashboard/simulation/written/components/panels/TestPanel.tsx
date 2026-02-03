import React, { useState, useEffect, useRef } from 'react';
import {
    Play,
    CheckCircle2,
    Terminal,
    Loader2,
    Plus,
    X,
    BarChart2,
    Pause,
    RotateCcw,
    Shuffle
} from 'lucide-react';
import { TerminalPanel } from './TerminalPanel';

function SortingVisualizer() {
    const [array, setArray] = useState<number[]>([]);
    const [isSorting, setIsSorting] = useState(false);
    const [algorithm, setAlgorithm] = useState('bubble');
    const [speed, setSpeed] = useState(50);
    const stopRef = useRef(false);

    useEffect(() => {
        resetArray();
    }, []);

    const resetArray = () => {
        stopRef.current = true;
        setIsSorting(false);
        const newArr = Array.from({ length: 30 }, () => Math.floor(Math.random() * 100) + 5);
        setArray(newArr);
        // Small timeout to allow stopRef to take effect before potentially restarting
        setTimeout(() => { stopRef.current = false; }, 100);
    };

    const runBubbleSort = async () => {
        setIsSorting(true);
        stopRef.current = false;
        const arr = [...array];
        const len = arr.length;

        for (let i = 0; i < len; i++) {
            for (let j = 0; j < len - i - 1; j++) {
                if (stopRef.current) return;

                // Visualize comparison (highlight)
                // In a real production app we'd use a more robust state for "active indices"
                // For this MVP, we just animate the swap

                if (arr[j] > arr[j + 1]) {
                    const temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                    setArray([...arr]);
                    await new Promise(r => setTimeout(r, 100 - speed));
                }
            }
        }
        setIsSorting(false);
    };

    const handleSort = () => {
        if (algorithm === 'bubble') runBubbleSort();
    };

    return (
        <div className="flex flex-col h-full p-4">
            {/* Controls */}
            <div className="flex flex-wrap items-center gap-4 mb-6 bg-slate-800/50 p-2 rounded-lg border border-white/5">
                <div className="flex items-center gap-2">
                    <button
                        onClick={resetArray}
                        disabled={isSorting}
                        className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-white disabled:opacity-50"
                        title="Generate New Array"
                    >
                        <Shuffle className="w-4 h-4" />
                    </button>
                    <button
                        onClick={isSorting ? () => { stopRef.current = true; setIsSorting(false); } : handleSort}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${isSorting ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-indigo-500 text-white hover:bg-indigo-600'
                            }`}
                    >
                        {isSorting ? <><Pause className="w-3.5 h-3.5" /> Stop</> : <><Play className="w-3.5 h-3.5" /> Sort</>}
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <select
                        value={algorithm}
                        onChange={(e) => setAlgorithm(e.target.value)}
                        disabled={isSorting}
                        className="bg-slate-900 border border-white/10 text-xs text-white rounded px-2 py-1 outline-none focus:border-indigo-500"
                    >
                        <option value="bubble">Bubble Sort</option>
                        <option value="merge" disabled>Merge Sort (Coming Soon)</option>
                        <option value="quick" disabled>Quick Sort (Coming Soon)</option>
                    </select>
                </div>

                <div className="flex items-center gap-2 ml-auto">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wide">Speed</span>
                    <input
                        type="range"
                        min="1"
                        max="90"
                        value={speed}
                        onChange={(e) => setSpeed(Number(e.target.value))}
                        disabled={isSorting}
                        className="w-24 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                </div>
            </div>

            {/* Canvas */}
            <div className="flex-1 flex items-end justify-center gap-1 bg-slate-900/50 rounded-lg border border-white/5 p-4 relative overflow-hidden">
                {array.map((val, idx) => (
                    <div
                        key={idx}
                        className="bg-indigo-500 hover:bg-indigo-400 transition-colors rounded-t w-full max-w-[20px]"
                        style={{ height: `${val}%`, opacity: 0.8 }}
                    />
                ))}
            </div>
            <div className="mt-2 text-center text-xs text-slate-500">
                {algorithm === 'bubble' ? 'Bubble Sort: O(n²)' : 'Sorting Algorithm'}
            </div>
        </div>
    );
}

interface TestPanelProps {
    consoleOutput: string | null;
    isRunningCode: boolean;
    handleRunCode: () => void;
    initialTestCases?: { id: number; input: string; expected: string; hidden: boolean }[];
}

export function TestPanel({
    consoleOutput,
    isRunningCode,
    handleRunCode,
    initialTestCases = [],
    history = []
}: TestPanelProps & { history?: any[] }) {
    const [resultTab, setResultTab] = useState<'testcases' | 'result' | 'visualizer' | 'terminal' | 'history'>('result');
    const [testCaseId, setTestCaseId] = useState(0);

    const [testCases, setTestCases] = useState<{ id: number; input: string; expected: string; hidden?: boolean }[]>([
        { id: 0, input: 'nums = [2,7,11,15], target = 9', expected: '[0,1]' },
        { id: 1, input: 'nums = [3,2,4], target = 6', expected: '[1,2]' },
        { id: 2, input: 'nums = [3,3], target = 6', expected: '[0,1]' },
    ]);

    useEffect(() => {
        if (initialTestCases && initialTestCases.length > 0) {
            setTestCases(initialTestCases.map((tc, idx) => ({ ...tc, id: idx })));
            setTestCaseId(0);
        }
    }, [initialTestCases]);

    const handleAddCase = () => {
        const newId = testCases.length > 0 ? Math.max(...testCases.map(t => t.id)) + 1 : 0;
        setTestCases([...testCases, { id: newId, input: '', expected: '' }]);
        setTestCaseId(testCases.length);
    };

    const handleDeleteCase = (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        const newCases = testCases.filter(t => t.id !== id);
        setTestCases(newCases);
        if (testCaseId >= newCases.length) {
            setTestCaseId(Math.max(0, newCases.length - 1));
        }
    };

    const updateTestCase = (field: 'input' | 'expected', value: string) => {
        const newCases = [...testCases];
        newCases[testCaseId] = { ...newCases[testCaseId], [field]: value };
        setTestCases(newCases);
    };

    return (
        <div className="h-full flex flex-col bg-[#1e1e1e]">
            <div className="flex items-center justify-between px-2 h-9 bg-[#252526] border-b border-white/10">
                <div className="flex gap-1 h-full pt-1">
                    <button
                        onClick={() => setResultTab('testcases')}
                        className={`px-4 text-xs font-medium rounded-t flex items-center gap-2 ${resultTab === 'testcases' ? 'bg-[#1e1e1e] text-indigo-400 border-t border-indigo-500' : 'text-slate-400 hover:bg-[#333]'}`}
                    >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Test Cases
                    </button>
                    <button
                        onClick={() => setResultTab('result')}
                        className={`px-4 text-xs font-medium rounded-t flex items-center gap-2 ${resultTab === 'result' ? 'bg-[#1e1e1e] text-emerald-400 border-t border-emerald-500' : 'text-slate-400 hover:bg-[#333]'}`}
                    >
                        <Terminal className="w-3.5 h-3.5" />
                        Console
                    </button>
                    <button
                        onClick={() => setResultTab('visualizer')}
                        className={`px-4 text-xs font-medium rounded-t flex items-center gap-2 ${resultTab === 'visualizer' ? 'bg-[#1e1e1e] text-amber-400 border-t border-amber-500' : 'text-slate-400 hover:bg-[#333]'}`}
                    >
                        <BarChart2 className="w-3.5 h-3.5" />
                        Visualizer
                    </button>
                    <button
                        onClick={() => setResultTab('terminal')}
                        className={`px-4 text-xs font-medium rounded-t flex items-center gap-2 ${resultTab === 'terminal' ? 'bg-[#1e1e1e] text-blue-400 border-t border-blue-500' : 'text-slate-400 hover:bg-[#333]'}`}
                    >
                        <span className="font-mono">$</span>
                        Terminal
                    </button>
                    <button
                        onClick={() => setResultTab('history')}
                        className={`px-4 text-xs font-medium rounded-t flex items-center gap-2 ${resultTab === 'history' ? 'bg-[#1e1e1e] text-purple-400 border-t border-purple-500' : 'text-slate-400 hover:bg-[#333]'}`}
                    >
                        <span className="font-mono">H</span>
                        History
                    </button>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={handleRunCode}
                        disabled={isRunningCode}
                        className="flex items-center gap-1.5 px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white text-xs rounded transition-colors"
                    >
                        {isRunningCode ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3 text-emerald-400" />}
                        Run
                    </button>
                </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto w-full">
                {resultTab === 'testcases' ? (
                    <div className="flex gap-4 h-full">
                        <div className="w-32 flex flex-col gap-1 border-r border-white/5 pr-4">
                            {testCases.map((tc, idx) => (
                                <div key={tc.id} className="relative group">
                                    <button
                                        onClick={() => setTestCaseId(idx)}
                                        className={`w-full px-3 py-2 text-left text-xs rounded transition-all border-l-2 ${testCaseId === idx ? 'bg-indigo-500/10 text-white border-indigo-500 font-medium' : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
                                    >
                                        Case {idx + 1}
                                    </button>
                                    <button
                                        onClick={(e) => handleDeleteCase(e, tc.id)}
                                        className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                            <button
                                onClick={handleAddCase}
                                className="mt-2 text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 px-3 py-1 hover:bg-white/5 rounded"
                            >
                                <Plus className="w-3 h-3" /> Add Case
                            </button>
                        </div>
                        <div className="flex-1 font-mono text-xs space-y-4">
                            {testCases.length > 0 ? (
                                <>
                                    <div>
                                        <label className="text-slate-500 block mb-1">Input:</label>
                                        <textarea
                                            value={testCases[testCaseId].input}
                                            onChange={(e) => updateTestCase('input', e.target.value)}
                                            className="w-full h-24 bg-slate-900 p-2 rounded border border-white/10 text-slate-300 focus:border-indigo-500/50 outline-none resize-none"
                                            placeholder="Enter input..."
                                        />
                                    </div>
                                    <div>
                                        <label className="text-slate-500 block mb-1">Expected Output:</label>
                                        <textarea
                                            value={testCases[testCaseId].expected}
                                            onChange={(e) => updateTestCase('expected', e.target.value)}
                                            className="w-full h-24 bg-slate-900 p-2 rounded border border-white/10 text-slate-300 focus:border-indigo-500/50 outline-none resize-none"
                                            placeholder="Enter expected output..."
                                        />
                                    </div>
                                </>
                            ) : (
                                <div className="text-slate-500 italic text-center mt-10">No test cases. Add one to start.</div>
                            )}
                        </div>
                    </div>
                ) : resultTab === 'visualizer' ? (
                    <div className="h-full flex flex-col relative">
                        <div className="absolute top-2 left-2 z-10 bg-black/60 backdrop-blur px-2 py-1 rounded text-[10px] text-slate-400 border border-white/10 pointer-events-none">
                            <span className="text-indigo-400 font-bold">Interactive Demo:</span> Algorithm Visualization
                        </div>
                        <SortingVisualizer />
                    </div>
                ) : resultTab === 'terminal' ? (
                    <div className="h-full flex flex-col">
                        <TerminalPanel visible={resultTab === 'terminal'} />
                    </div>
                ) : resultTab === 'history' ? (
                    <div className="h-full overflow-y-auto">
                        {history && history.length > 0 ? (
                            <div className="space-y-2">
                                {history.map((entry: any, i: number) => (
                                    <div key={i} className="bg-slate-800/30 p-2 rounded border border-white/5 text-xs font-mono">
                                        <div className="flex justify-between text-slate-400 mb-1">
                                            <span>{new Date(entry.timestamp).toLocaleTimeString()}</span>
                                            <span className={entry.status === 'Accepted' ? 'text-emerald-400' : 'text-red-400'}>{entry.status}</span>
                                        </div>
                                        <div className="truncate text-slate-500">{entry.code.substring(0, 50)}...</div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center text-slate-500 mt-10 text-xs">No submission history yet.</div>
                        )}
                    </div>
                ) : (
                    <div className="font-mono text-xs w-full">
                        {consoleOutput ? (
                            <pre className={`${consoleOutput.startsWith('Error') || consoleOutput.includes('Error:') ? 'text-red-400' : 'text-slate-300'} whitespace-pre-wrap break-all`}>
                                {consoleOutput}
                            </pre>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-3">
                                <div className="w-12 h-12 rounded-full bg-slate-800/50 flex items-center justify-center mb-1">
                                    <Terminal className="w-6 h-6 opacity-50" />
                                </div>
                                <p className="text-sm">Run your code to see output results here.</p>
                                <button
                                    onClick={handleRunCode}
                                    disabled={isRunningCode}
                                    className="mt-2 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded transition-colors flex items-center gap-2"
                                >
                                    {isRunningCode ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                                    Run Code
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
