import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { Settings, RotateCcw, Timer, PlayCircle, Search, Bug } from 'lucide-react';
import { EditorSettings, SettingsModal } from './SettingsModal';

interface CodeEditorProps {
    selectedLanguage: string;
    setSelectedLanguage: (l: string) => void;
    currentQuestionId: string;
    answers: Record<string, string>;
    setAnswers: React.Dispatch<React.SetStateAction<Record<string, string>>>;
    onReset?: () => void;
}

export function CodeEditor({
    selectedLanguage,
    setSelectedLanguage,
    currentQuestionId,
    answers,
    setAnswers,
    onReset
}: CodeEditorProps) {
    // Local state for settings (persisted via prop in parent ideally, but local here for now to move fast)
    // Actually, users want persistence, so let's use localStorage here if not passed from parent.
    // To keep it simple, I'll manage state here and persist.

    const [showSettings, setShowSettings] = useState(false);
    const [settings, setSettings] = useState<EditorSettings>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('editor_settings');
            return saved ? JSON.parse(saved) : {
                fontSize: 14,
                tabSize: 4,
                showLineNumbers: true,
                minimap: true,
                wordWrap: 'on'
            };
        }
        return { fontSize: 14, tabSize: 4, showLineNumbers: true, minimap: true, wordWrap: 'on' };
    });

    const updateSettings = (newSettings: EditorSettings) => {
        setSettings(newSettings);
        localStorage.setItem('editor_settings', JSON.stringify(newSettings));
    };

    const [timerActive, setTimerActive] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0); // in seconds
    const [timerMode, setTimerMode] = useState<'stopwatch' | 'countdown'>('stopwatch');

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (timerActive) {
            interval = setInterval(() => {
                setTimeLeft(prev => timerMode === 'countdown' ? Math.max(0, prev - 1) : prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [timerActive, timerMode]);

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    const toggleTimer = () => setTimerActive(!timerActive);
    const setPreset = (minutes: number) => {
        setTimerMode('countdown');
        setTimeLeft(minutes * 60);
        setTimerActive(true);
    };

    // Feature: File Tabs
    interface FileTab {
        id: string;
        name: string;
        language: string;
        content: string;
    }

    const [files, setFiles] = useState<FileTab[]>([
        { id: 'main', name: 'Solution.ts', language: selectedLanguage, content: answers[currentQuestionId] || '' }
    ]);
    const [activeFileId, setActiveFileId] = useState<string>('main');

    // Sync external answers prop with internal file state
    useEffect(() => {
        setFiles(prev => prev.map(f => f.id === 'main' ? { ...f, content: answers[currentQuestionId] || '', language: selectedLanguage } : f));
    }, [answers, currentQuestionId, selectedLanguage]);

    const handleFileChange = (value: string | undefined) => {
        const newValue = value || '';
        setFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, content: newValue } : f));

        // If editing main file, sync back to parent
        if (activeFileId === 'main') {
            setAnswers(prev => ({ ...prev, [currentQuestionId]: newValue }));
        }
    };

    const handleAddFile = () => {
        const newId = `file-${Date.now()}`;
        const newFile = { id: newId, name: `scratchpad-${files.length}.txt`, language: 'plaintext', content: '' };
        setFiles([...files, newFile]);
        setActiveFileId(newId);
    };

    const handleCloseFile = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (files.length === 1) return; // Prevent closing last file
        const newFiles = files.filter(f => f.id !== id);
        setFiles(newFiles);
        if (activeFileId === id) {
            setActiveFileId(newFiles[newFiles.length - 1].id);
        }
    };

    const activeFile = files.find(f => f.id === activeFileId) || files[0];

    return (
        <div className="h-full flex flex-col relative bg-[#1e1e1e]">
            {showSettings && (
                <SettingsModal
                    settings={settings}
                    onUpdate={updateSettings}
                    onClose={() => setShowSettings(false)}
                />
            )}

            {/* Tab Bar */}
            <div className="flex items-center bg-[#252526] border-b border-black select-none overflow-x-auto scrolbar-hide">
                {files.map(file => (
                    <div
                        key={file.id}
                        onClick={() => setActiveFileId(file.id)}
                        className={`
                            group flex items-center gap-2 px-3 py-2 text-xs border-r border-white/5 cursor-pointer min-w-[120px] max-w-[200px]
                            ${activeFileId === file.id ? 'bg-[#1e1e1e] text-white border-t-2 border-t-indigo-500' : 'bg-[#2d2d2d] text-slate-400 hover:bg-[#2a2a2a]'}
                        `}
                    >
                        <span className="truncate flex-1">{file.name}</span>
                        {files.length > 1 && (
                            <button
                                onClick={(e) => handleCloseFile(e, file.id)}
                                className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-white/10 rounded text-slate-400 hover:text-white"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        )}
                    </div>
                ))}
                <button
                    onClick={handleAddFile}
                    className="px-3 py-2 text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                    title="New Scratchpad"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                </button>
            </div>

            {/* Toolbar (Language, Timer, Actions) */}
            <div className="h-9 border-b border-white/10 bg-[#1e1e1e] flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                    {/* Language only for main file, or detect based on ext */}
                    {activeFileId === 'main' && (
                        <select
                            value={selectedLanguage}
                            onChange={(e) => setSelectedLanguage(e.target.value)}
                            className="bg-transparent text-xs text-indigo-400 font-medium outline-none cursor-pointer"
                        >
                            <option value="javascript">JavaScript</option>
                            <option value="python">Python</option>
                            <option value="java">Java</option>
                            <option value="cpp">C++</option>
                        </select>
                    )}
                    {activeFileId !== 'main' && (
                        <span className="text-xs text-slate-500 italic ml-2">Scratchpad</span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {/* Timer Controls */}
                    <div className="flex items-center gap-1.5 px-2 mr-2">
                        <button
                            onClick={toggleTimer}
                            className={`flex items-center gap-1.5 text-xs font-mono font-medium transition-colors ${timerActive ? 'text-emerald-400' : 'text-slate-400 hover:text-white'}`}
                        >
                            <Timer className="w-3.5 h-3.5" />
                            {formatTime(timeLeft)}
                        </button>
                        {!timerActive && timeLeft === 0 && (
                            <div className="flex items-center gap-1 ml-1 border-l border-white/10 pl-1.5">
                                <button onClick={() => setPreset(30)} className="text-[9px] text-slate-500 hover:text-indigo-400">30m</button>
                                <button onClick={() => setPreset(45)} className="text-[9px] text-slate-500 hover:text-indigo-400">45m</button>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-1 mr-2 border-r border-white/10 pr-2">
                        <button className="p-1.5 text-slate-400 hover:text-indigo-400 rounded hover:bg-white/5" title="Explain Code">
                            <Search className="w-3.5 h-3.5" />
                        </button>
                        <button className="p-1.5 text-slate-400 hover:text-amber-400 rounded hover:bg-white/5" title="Debug Code">
                            <Bug className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    <button
                        className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/10"
                        title="Settings"
                        onClick={() => setShowSettings(true)}
                    >
                        <Settings className="w-3.5 h-3.5" />
                    </button>
                    <button
                        className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/10"
                        title="Reset Code"
                        onClick={onReset}
                    >
                        <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            <div className="flex-1">
                <Editor
                    height="100%"
                    language={activeFile.language === selectedLanguage ? selectedLanguage : activeFile.language} // Handle main vs scratchpad language
                    theme="vs-dark"
                    value={activeFile.content}
                    onChange={handleFileChange}
                    options={{
                        minimap: { enabled: settings.minimap },
                        fontSize: settings.fontSize,
                        tabSize: settings.tabSize,
                        lineNumbers: settings.showLineNumbers ? 'on' : 'off',
                        wordWrap: settings.wordWrap,
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                        padding: { top: 16 }
                    }}
                />
            </div>
        </div>
    );
}
