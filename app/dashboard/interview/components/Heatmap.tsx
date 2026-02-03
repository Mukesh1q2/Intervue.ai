'use client';

import { SkillHeatmapItem } from '@/lib/types';

interface HeatmapProps {
    data: SkillHeatmapItem[];
}

export default function Heatmap({ data }: HeatmapProps) {
    // Sort by score descending
    const sortedSkills = [...data].sort((a, b) => b.score - a.score);

    if (sortedSkills.length === 0) {
        return <div className="text-gray-500 text-sm">No skill data recorded.</div>;
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedSkills.map((item) => (
                <div
                    key={item.skill}
                    className="relative group bg-glass-light rounded-xl p-4 hover:bg-glass-heavy transition-colors border border-glass-border overflow-hidden"
                >
                    {/* Progress Bar Background */}
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-gray-800">
                        <div
                            className={`h-full transition-all duration-500 ${item.score >= 80 ? 'bg-green-500' :
                                    item.score >= 50 ? 'bg-yellow-500' :
                                        'bg-red-500'
                                }`}
                            style={{ width: `${item.score}%` }}
                        />
                    </div>

                    <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-gray-200 truncate pr-2" title={item.skill}>
                            {item.skill}
                        </h4>
                        <span className={`text-xs font-mono px-2 py-0.5 rounded-full border ${item.score >= 80 ? 'border-green-500/30 text-green-400 bg-green-500/10' :
                                item.score >= 50 ? 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10' :
                                    'border-red-500/30 text-red-400 bg-red-500/10'
                            }`}>
                            {item.score}%
                        </span>
                    </div>

                    <div className="text-sm text-gray-400 mb-2 capitalize">
                        {item.level.replace('_', ' ')}
                    </div>

                    {/* Evidence / Notes (Optional tooltip or expansion) */}
                    {item.evidence && item.evidence.length > 0 && (
                        <div className="text-xs text-gray-500 italic truncate">
                            "{item.evidence[0]}"
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
