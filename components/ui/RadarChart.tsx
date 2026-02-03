import React from 'react';
import { motion } from 'framer-motion';

interface RadarChartProps {
    data: { label: string; value: number }[];
    size?: number;
    color?: string;
}

export const RadarChart: React.FC<RadarChartProps> = ({
    data,
    size = 300,
    color = '#6366f1' // Indigo-500
}) => {
    const radius = size / 2;
    const center = size / 2;
    const angleStep = (Math.PI * 2) / data.length;
    const scale = radius - 40; // Padding

    // Helper to get coordinates
    const getPoint = (value: number, index: number) => {
        const angle = index * angleStep - Math.PI / 2; // Start from top
        const r = (value / 100) * scale;
        return {
            x: center + r * Math.cos(angle),
            y: center + r * Math.sin(angle)
        };
    };

    // Generate polygon points
    const points = data.map((d, i) => {
        const p = getPoint(d.value, i);
        return `${p.x},${p.y}`;
    }).join(' ');

    // Generate grid levels (20%, 40%, 60%, 80%, 100%)
    const levels = [0.2, 0.4, 0.6, 0.8, 1].map(level =>
        data.map((_, i) => {
            const p = getPoint(100 * level, i);
            return `${p.x},${p.y}`;
        }).join(' ')
    );

    return (
        <div className="relative flex justify-center items-center">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                {/* Background Grid */}
                {levels.map((levelPoints, i) => (
                    <polygon
                        key={i}
                        points={levelPoints}
                        fill="none"
                        stroke="#334155" // Slate-700
                        strokeWidth="1"
                        strokeDasharray="4 4"
                    />
                ))}

                {/* Axes */}
                {data.map((_, i) => {
                    const p = getPoint(100, i);
                    return (
                        <line
                            key={i}
                            x1={center}
                            y1={center}
                            x2={p.x}
                            y2={p.y}
                            stroke="#334155"
                            strokeWidth="1"
                        />
                    );
                })}

                {/* Data Polygon */}
                <motion.polygon
                    points={points}
                    fill={color}
                    fillOpacity="0.2"
                    stroke={color}
                    strokeWidth="2"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                />

                {/* Data Points */}
                {data.map((d, i) => {
                    const p = getPoint(d.value, i);
                    return (
                        <motion.circle
                            key={i}
                            cx={p.x}
                            cy={p.y}
                            r="4"
                            fill={color}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.5 + i * 0.1 }}
                        />
                    );
                })}

                {/* Labels */}
                {data.map((d, i) => {
                    const angle = i * angleStep - Math.PI / 2;
                    // Push labels out a bit further than 100%
                    const labelRadius = scale + 25;
                    const x = center + labelRadius * Math.cos(angle);
                    const y = center + labelRadius * Math.sin(angle);

                    return (
                        <text
                            key={i}
                            x={x}
                            y={y}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill="#94a3b8" // Slate-400
                            fontSize="10"
                            className="uppercase font-bold tracking-wider"
                        >
                            {d.label}
                        </text>
                    );
                })}
            </svg>
        </div>
    );
};
