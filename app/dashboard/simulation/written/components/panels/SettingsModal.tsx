
import React from 'react';
import { X } from 'lucide-react';

export interface EditorSettings {
    fontSize: number;
    tabSize: number;
    showLineNumbers: boolean;
    minimap: boolean;
    wordWrap: 'on' | 'off';
}

interface SettingsModalProps {
    settings: EditorSettings;
    onUpdate: (newSettings: EditorSettings) => void;
    onClose: () => void;
}

export function SettingsModal({ settings, onUpdate, onClose }: SettingsModalProps) {
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="bg-[#1e1e1e] border border-white/10 rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-white/10 bg-[#252526]">
                    <h2 className="text-lg font-medium text-white">Editor Settings</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Font Size */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Font Size: {settings.fontSize}px</label>
                        <input
                            type="range"
                            min="10"
                            max="24"
                            step="1"
                            value={settings.fontSize}
                            onChange={(e) => onUpdate({ ...settings, fontSize: parseInt(e.target.value) })}
                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                        />
                        <div className="flex justify-between text-xs text-slate-500">
                            <span>10px</span>
                            <span>24px</span>
                        </div>
                    </div>

                    {/* Tab Size */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Tab Size</label>
                        <div className="grid grid-cols-2 gap-2">
                            {[2, 4].map(size => (
                                <button
                                    key={size}
                                    onClick={() => onUpdate({ ...settings, tabSize: size })}
                                    className={`px-3 py-2 text-sm rounded border transition-colors ${settings.tabSize === size
                                        ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/50'
                                        : 'bg-slate-800 text-slate-400 border-white/5 hover:border-white/10'}`}
                                >
                                    {size} Spaces
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Toggles */}
                    <div className="space-y-3 pt-2">
                        <label className="flex items-center justify-between cursor-pointer group">
                            <span className="text-sm text-slate-300 group-hover:text-white transition-colors">Show Line Numbers</span>
                            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${settings.showLineNumbers ? 'bg-indigo-500' : 'bg-slate-700'}`} onClick={() => onUpdate({ ...settings, showLineNumbers: !settings.showLineNumbers })}>
                                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${settings.showLineNumbers ? 'translate-x-4' : 'translate-x-0'}`} />
                            </div>
                        </label>

                        <label className="flex items-center justify-between cursor-pointer group">
                            <span className="text-sm text-slate-300 group-hover:text-white transition-colors">Minimap</span>
                            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${settings.minimap ? 'bg-indigo-500' : 'bg-slate-700'}`} onClick={() => onUpdate({ ...settings, minimap: !settings.minimap })}>
                                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${settings.minimap ? 'translate-x-4' : 'translate-x-0'}`} />
                            </div>
                        </label>

                        <label className="flex items-center justify-between cursor-pointer group">
                            <span className="text-sm text-slate-300 group-hover:text-white transition-colors">Word Wrap</span>
                            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${settings.wordWrap === 'on' ? 'bg-indigo-500' : 'bg-slate-700'}`} onClick={() => onUpdate({ ...settings, wordWrap: settings.wordWrap === 'on' ? 'off' : 'on' })}>
                                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${settings.wordWrap === 'on' ? 'translate-x-4' : 'translate-x-0'}`} />
                            </div>
                        </label>
                    </div>
                </div>

                <div className="p-4 bg-black/20 border-t border-white/10 text-center">
                    <button onClick={onClose} className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}
