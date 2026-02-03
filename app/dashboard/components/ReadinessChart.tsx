'use client';

import { motion } from 'framer-motion';

export function ReadinessChart() {
    const score = 72; // Calculated dynamically later (Mock for now)

    // Circle config
    const size = 180;
    const strokeWidth = 12;
    const center = size / 2;
    const radius = size / 2 - strokeWidth * 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (score / 100) * circumference;

    return (
        <div className="flex flex-col items-center justify-center py-6">
            <div className="relative">
                <svg width={size} height={size} className="transform -rotate-90">
                    {/* Track */}
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="transparent"
                        className="stroke-muted/20"
                        strokeWidth={strokeWidth}
                    />
                    {/* Indicator */}
                    <motion.circle
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="transparent"
                        stroke="#6366f1" // Indigo-500
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference}
                        strokeLinecap="round"
                    />
                </svg>
                {/* Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold text-foreground">{score}%</span>
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Ready</span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6 w-full text-center">
                <div className="p-3 rounded-lg bg-card/50 border border-border/50">
                    <div className="text-2xl font-bold text-primary">High</div>
                    <div className="text-xs text-muted-foreground">Confidence</div>
                </div>
                <div className="p-3 rounded-lg bg-card/50 border border-border/50">
                    <div className="text-2xl font-bold text-emerald-500">3</div>
                    <div className="text-xs text-muted-foreground">Mock Data</div>
                </div>
            </div>
        </div>
    );
}
