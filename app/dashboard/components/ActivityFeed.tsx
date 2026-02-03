'use client';

import { FileText, Target, Eye, Sparkles } from 'lucide-react';

export function ActivityFeed() {
    // Mock Data for now
    const activities = [
        {
            id: 1,
            type: 'resume',
            title: 'Resume Analysis Completed',
            desc: 'Your "Frontend Engineer" resume scored 85/100.',
            time: '2 hours ago',
            icon: FileText,
            color: 'bg-blue-500'
        },
        {
            id: 2,
            type: 'interview',
            title: 'Mock Interview: System Design',
            desc: 'Completed practice session with score 7.5/10.',
            time: 'Yesterday',
            icon: Target,
            color: 'bg-purple-500'
        },
        {
            id: 3,
            type: 'view',
            title: 'Profile Viewed',
            desc: 'A recruiter from TechFlow viewed your profile.',
            time: '2 days ago',
            icon: Eye,
            color: 'bg-emerald-500'
        }
    ];

    return (
        <div className="space-y-6">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                Recent Activity
            </h2>
            <div className="relative border-l border-border ml-3 space-y-8">
                {activities.map((item, idx) => (
                    <div key={item.id} className="relative pl-8">
                        {/* Dot */}
                        <div className={`absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full ${item.color} ring-4 ring-background`} />

                        <div className="space-y-1">
                            <h4 className="text-sm font-medium text-foreground">{item.title}</h4>
                            <p className="text-xs text-muted-foreground line-clamp-2">{item.desc}</p>
                            <span className="text-[10px] text-muted-foreground/60">{item.time}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
