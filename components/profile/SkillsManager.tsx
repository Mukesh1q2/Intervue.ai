'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, X, Check, Loader2 } from 'lucide-react';

interface SkillsManagerProps {
    skills: string[];
    onUpdate: (skills: string[]) => Promise<void>;
}

const suggestedSkills = [
    'JavaScript', 'TypeScript', 'Python', 'React', 'Node.js',
    'SQL', 'AWS', 'Docker', 'Git', 'Machine Learning',
    'Product Management', 'Data Analysis', 'UI/UX Design',
    'Agile', 'Leadership', 'Communication'
];

export function SkillsManager({ skills, onUpdate }: SkillsManagerProps) {
    const [localSkills, setLocalSkills] = useState<string[]>(skills);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    const addSkill = (skill: string) => {
        const trimmed = skill.trim();
        if (trimmed && !localSkills.includes(trimmed)) {
            setLocalSkills([...localSkills, trimmed]);
            setHasChanges(true);
        }
        setInputValue('');
    };

    const removeSkill = (skill: string) => {
        setLocalSkills(localSkills.filter(s => s !== skill));
        setHasChanges(true);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && inputValue.trim()) {
            e.preventDefault();
            addSkill(inputValue);
        }
    };

    const handleSave = async () => {
        setIsLoading(true);
        try {
            await onUpdate(localSkills);
            setHasChanges(false);
        } finally {
            setIsLoading(false);
        }
    };

    const availableSuggestions = suggestedSkills.filter(s => !localSkills.includes(s));

    return (
        <div className="space-y-4">
            {/* Current Skills */}
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">Your Skills</label>
                <div className="flex flex-wrap gap-2 min-h-[48px] p-3 rounded-xl bg-white/5 border border-white/10">
                    {localSkills.length === 0 ? (
                        <span className="text-slate-500 text-sm">No skills added yet</span>
                    ) : (
                        localSkills.map((skill) => (
                            <motion.span
                                key={skill}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm"
                            >
                                {skill}
                                <button
                                    onClick={() => removeSkill(skill)}
                                    className="hover:text-red-400 transition-colors"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </motion.span>
                        ))
                    )}
                </div>
            </div>

            {/* Add Skill Input */}
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Add a skill</label>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type a skill and press Enter"
                        className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                    <button
                        onClick={() => addSkill(inputValue)}
                        disabled={!inputValue.trim()}
                        className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white hover:bg-white/10 transition-colors disabled:opacity-50"
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Suggested Skills */}
            {availableSuggestions.length > 0 && (
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Suggested Skills</label>
                    <div className="flex flex-wrap gap-2">
                        {availableSuggestions.slice(0, 8).map((skill) => (
                            <button
                                key={skill}
                                onClick={() => addSkill(skill)}
                                className="px-3 py-1.5 rounded-full border border-white/10 text-slate-400 text-sm hover:border-primary/50 hover:text-primary transition-colors flex items-center gap-1"
                            >
                                <Plus className="w-3 h-3" />
                                {skill}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Save Button */}
            {hasChanges && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-end"
                >
                    <button
                        onClick={handleSave}
                        disabled={isLoading}
                        className="px-4 py-2 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Check className="w-4 h-4" />
                        )}
                        Save Skills
                    </button>
                </motion.div>
            )}
        </div>
    );
}
