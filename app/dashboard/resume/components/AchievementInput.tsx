'use client';

import { useState } from 'react';
import { Sparkles, Loader2, X, Plus, Check } from 'lucide-react';
import { improveAchievement } from '@/lib/services/aiSuggestions';
import { cn } from '@/lib/utils';

interface AchievementInputProps {
    achievements: string[];
    onChange: (achievements: string[]) => void;
    context?: { role?: string; company?: string };
}

export default function AchievementInput({ achievements, onChange, context }: AchievementInputProps) {
    const [inputValue, setInputValue] = useState('');
    const [improvingIndex, setImprovingIndex] = useState<number | null>(null);
    const [suggestion, setSuggestion] = useState<{ index: number; original: string; improved: string } | null>(null);

    const addAchievement = () => {
        if (inputValue.trim()) {
            onChange([...achievements, inputValue.trim()]);
            setInputValue('');
        }
    };

    const removeAchievement = (index: number) => {
        onChange(achievements.filter((_, i) => i !== index));
        if (suggestion?.index === index) {
            setSuggestion(null);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addAchievement();
        }
    };

    const handleImprove = async (index: number) => {
        setImprovingIndex(index);
        setSuggestion(null);

        try {
            const result = await improveAchievement(achievements[index], context);
            if (result && result.improved !== result.original) {
                setSuggestion({
                    index,
                    original: result.original,
                    improved: result.improved,
                });
            }
        } catch (error) {
            console.error('AI suggestion failed:', error);
        } finally {
            setImprovingIndex(null);
        }
    };

    const acceptSuggestion = () => {
        if (!suggestion) return;
        const newAchievements = [...achievements];
        newAchievements[suggestion.index] = suggestion.improved;
        onChange(newAchievements);
        setSuggestion(null);
    };

    const rejectSuggestion = () => {
        setSuggestion(null);
    };

    return (
        <div className="space-y-3">
            {/* Achievement List */}
            <div className="space-y-2">
                {achievements.map((achievement, index) => (
                    <div key={index} className="group relative">
                        <div className={cn(
                            "flex items-start gap-2 p-3 bg-glass-heavy rounded-lg border transition-all",
                            suggestion?.index === index
                                ? "border-primary/50"
                                : "border-glass-border hover:border-glass-border/80"
                        )}>
                            {/* Bullet */}
                            <span className="text-primary mt-0.5">•</span>

                            {/* Achievement Text */}
                            <p className="flex-1 text-sm text-gray-200 leading-relaxed">
                                {achievement}
                            </p>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                {/* AI Improve Button */}
                                <button
                                    onClick={() => handleImprove(index)}
                                    disabled={improvingIndex !== null}
                                    className={cn(
                                        "p-1.5 rounded text-xs transition-all",
                                        improvingIndex === index
                                            ? "bg-primary/20 text-primary"
                                            : "hover:bg-primary/10 text-gray-400 hover:text-primary"
                                    )}
                                    title="Improve with AI"
                                >
                                    {improvingIndex === index ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <Sparkles className="w-3.5 h-3.5" />
                                    )}
                                </button>

                                {/* Remove Button */}
                                <button
                                    onClick={() => removeAchievement(index)}
                                    className="p-1.5 rounded hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-all"
                                    title="Remove"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        {/* AI Suggestion Preview */}
                        {suggestion?.index === index && (
                            <div className="mt-2 p-3 bg-primary/5 border border-primary/20 rounded-lg animate-in fade-in slide-in-from-top-2 duration-200">
                                <div className="flex items-start justify-between gap-3 mb-2">
                                    <div className="flex items-center gap-2">
                                        <Sparkles className="w-4 h-4 text-primary" />
                                        <span className="text-xs font-medium text-primary">AI Suggestion</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={acceptSuggestion}
                                            className="p-1 rounded bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors"
                                            title="Accept"
                                        >
                                            <Check className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            onClick={rejectSuggestion}
                                            className="p-1 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                                            title="Reject"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                                <p className="text-sm text-gray-200 leading-relaxed">
                                    {suggestion.improved}
                                </p>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Add New Achievement */}
            <div className="flex gap-2">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Add achievement..."
                    className="flex-1 px-3 py-2 bg-glass-heavy border border-glass-border rounded-lg text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-primary/50"
                />
                <button
                    onClick={addAchievement}
                    disabled={!inputValue.trim()}
                    className={cn(
                        "p-2 rounded-lg transition-colors",
                        inputValue.trim()
                            ? "bg-primary/20 text-primary hover:bg-primary/30"
                            : "bg-glass-heavy text-gray-500 cursor-not-allowed"
                    )}
                >
                    <Plus className="w-4 h-4" />
                </button>
            </div>

            {/* Hint */}
            <p className="text-xs text-gray-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Hover over achievements to improve with AI
            </p>
        </div>
    );
}
