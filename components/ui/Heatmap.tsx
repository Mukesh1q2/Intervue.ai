import React from 'react';
import { motion } from 'framer-motion';

interface HeatmapProps {
    data: { label: string; score: number }[];
}

export const Heatmap: React.FC<HeatmapProps> = ({ data }) => {
    // Helper to determine color based on score
    const getColor = (score: number) => {
        if (score >= 90) return 'bg-emerald-500';
        if (score >= 75) return 'bg-emerald-600/80';
        if (score >= 60) return 'bg-yellow-500';
        if (score >= 40) return 'bg-orange-500';
        return 'bg-red-500';
    };

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {data.map((item, index) => (
                <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex flex-col gap-1 p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors"
                >
                    <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400 font-medium truncate" title={item.label}>
                            {item.label}
                        </span>
                        <span className={`font-mono font-bold ${item.score >= 80 ? 'text-emerald-400' :
                                item.score >= 60 ? 'text-yellow-400' : 'text-red-400'
                            }`}>
                            {item.score}%
                        </span>
                    </div>

                    {/* Progress Bar with "Heat" Color */}
                    <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden mt-1">
                        <motion.div
                            className={`h-full ${getColor(item.score)}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${item.score}%` }}
                            transition={{ duration: 1, delay: 0.5 }}
                        />
                    </div>
                </motion.div>
            ))}
        </div>
    );
};
