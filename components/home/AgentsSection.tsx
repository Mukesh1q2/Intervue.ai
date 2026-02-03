'use client';

import { motion } from 'framer-motion';
import {
    Compass,
    Layout,
    PenTool,
    Network,
    CheckCircle2
} from 'lucide-react';

// Agent Data
const agents = [
    {
        id: 'scout',
        name: 'SCOUT',
        role: 'Opportunity Discovery & Market Intelligence',
        description: 'Scout finds opportunities worth your time — not noise.',
        icon: Compass,
        details: [
            'Aggregates jobs from trusted sources',
            'Filters roles based on your skills',
            'Highlights hidden opportunities'
        ],
        color: 'text-blue-400',
        bg: 'bg-blue-400/10',
        border: 'border-blue-400/20'
    },
    {
        id: 'architect',
        name: 'ARCHITECT',
        role: 'Resume & Job Alignment Intelligence',
        description: 'Architect aligns your experience to what hiring teams actually evaluate.',
        icon: Layout,
        details: [
            'Breaks down job requirements',
            'Identifies gaps and weak signals',
            'Suggests resume restructuring'
        ],
        color: 'text-purple-400',
        bg: 'bg-purple-400/10',
        border: 'border-purple-400/20'
    },
    {
        id: 'composer',
        name: 'COMPOSER',
        role: 'Application Content Creation',
        description: 'Composer helps you present your story clearly and professionally.',
        icon: PenTool,
        details: [
            'Generates ATS-friendly resumes',
            'Drafts role-specific cover letters',
            'Adjusts tone based on company'
        ],
        color: 'text-emerald-400',
        bg: 'bg-emerald-400/10',
        border: 'border-emerald-400/20'
    },
    {
        id: 'connector',
        name: 'CONNECTOR',
        role: 'Human Outreach & Referral Strategy',
        description: 'Connector helps you approach the right people the right way.',
        icon: Network,
        details: [
            'Suggests who to reach out to',
            'Drafts respectful messages',
            'Prepares you for human contact'
        ],
        color: 'text-orange-400',
        bg: 'bg-orange-400/10',
        border: 'border-orange-400/20'
    }
];

export function AgentsSection() {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
    };

    return (
        <section className="py-24 px-6 bg-secondary/30">
            <div className="max-w-7xl mx-auto">
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="grid md:grid-cols-2 gap-6"
                >
                    {agents.map((agent) => (
                        <motion.div
                            key={agent.id}
                            variants={itemVariants}
                            className={`group relative p-8 rounded-2xl border ${agent.border} ${agent.bg} hover:bg-opacity-20 transition-all duration-300 backdrop-blur-sm`}
                        >
                            <div className="flex items-start justify-between mb-6">
                                <div className={`p-3 rounded-xl bg-card ${agent.color}`}>
                                    <agent.icon className="w-8 h-8" />
                                </div>
                                <span className={`text-xs font-bold tracking-wider ${agent.color} opacity-70`}>
                                    {agent.name}
                                </span>
                            </div>

                            <h3 className="text-2xl font-bold text-foreground mb-2">{agent.role}</h3>
                            <p className="text-muted-foreground mb-6 text-lg">{agent.description}</p>

                            <ul className="space-y-3">
                                {agent.details.map((detail, i) => (
                                    <li key={i} className="flex items-start gap-3 text-muted-foreground text-sm">
                                        <CheckCircle2 className={`w-4 h-4 mt-0.5 ${agent.color}`} />
                                        {detail}
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
}
