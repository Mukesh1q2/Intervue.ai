"use client"

import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';
import { motion } from 'framer-motion';

interface SkillRadarProps {
    jobSkills: string[];
    userSkills: string[]; // In a real app, this would come from the user store
}

export function SkillRadar({ jobSkills, userSkills }: SkillRadarProps) {
    // Generate data for the chart
    // We mock the user's proficiency for visual demonstration if exact score isn't known
    const data = jobSkills.slice(0, 6).map(skill => {
        // Simple mock matching logic: if user has skill, 80-100 score. If not, 20-50.
        const hasSkill = userSkills.some(us => us.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(us.toLowerCase()));
        return {
            subject: skill,
            Required: 100, // Job always requires "100%" of the skill
            You: hasSkill ? 85 + Math.random() * 15 : 30 + Math.random() * 20,
            fullMark: 100,
        };
    });

    if (data.length < 3) return null; // Radar looks bad with < 3 points

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full h-[300px] -ml-6"
        >
            <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
                    <PolarGrid stroke="rgba(255,255,255,0.1)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />

                    <Radar
                        name="Required"
                        dataKey="Required"
                        stroke="#6366f1" // Indigo-500
                        strokeOpacity={0.3}
                        fill="#6366f1"
                        fillOpacity={0.1}
                    />
                    <Radar
                        name="You"
                        dataKey="You"
                        stroke="#22c55e" // Green-500
                        strokeWidth={2}
                        fill="#22c55e"
                        fillOpacity={0.4}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                </RadarChart>
            </ResponsiveContainer>
        </motion.div>
    );
}
