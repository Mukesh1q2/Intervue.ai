'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    BarChart3,
    TrendingUp,
    TrendingDown,
    Target,
    Briefcase,
    FileText,
    Eye,
    Clock,
    Calendar,
    ChevronDown,
    ArrowUpRight,
    Loader2
} from 'lucide-react';
import Header from '@/components/layout/Header';

// Mock data - would come from API
const stats = [
    {
        label: 'Total Applications',
        value: 24,
        change: +12,
        changeType: 'positive',
        icon: Briefcase,
        color: 'from-blue-500 to-cyan-500',
    },
    {
        label: 'Interviews Scheduled',
        value: 5,
        change: +2,
        changeType: 'positive',
        icon: Target,
        color: 'from-purple-500 to-pink-500',
    },
    {
        label: 'Profile Views',
        value: 142,
        change: +28,
        changeType: 'positive',
        icon: Eye,
        color: 'from-green-500 to-emerald-500',
    },
    {
        label: 'Response Rate',
        value: '21%',
        change: -3,
        changeType: 'negative',
        icon: Clock,
        color: 'from-orange-500 to-red-500',
    },
];

const recentActivity = [
    { type: 'application', title: 'Applied to Senior Developer at Google', time: '2 hours ago' },
    { type: 'view', title: 'Your profile was viewed by a recruiter', time: '5 hours ago' },
    { type: 'interview', title: 'Interview scheduled with Meta', time: '1 day ago' },
    { type: 'resume', title: 'Resume downloaded 3 times', time: '2 days ago' },
    { type: 'application', title: 'Applied to Tech Lead at Amazon', time: '3 days ago' },
];

const weeklyData = [
    { day: 'Mon', applications: 3, views: 12 },
    { day: 'Tue', applications: 5, views: 18 },
    { day: 'Wed', applications: 2, views: 15 },
    { day: 'Thu', applications: 4, views: 22 },
    { day: 'Fri', applications: 6, views: 28 },
    { day: 'Sat', applications: 1, views: 8 },
    { day: 'Sun', applications: 3, views: 14 },
];

export default function AnalyticsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [timeRange, setTimeRange] = useState('7d');

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    if (status === 'unauthenticated') {
        router.push('/login?callbackUrl=/dashboard/analytics');
        return null;
    }

    const maxViews = Math.max(...weeklyData.map(d => d.views));

    return (
        <>
            <Header />
            <div className="container mx-auto px-4 pt-24 pb-12">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row md:items-center md:justify-between mb-8"
                >
                    <div>
                        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                            <BarChart3 className="w-8 h-8 text-primary" />
                            Analytics
                        </h1>
                        <p className="text-slate-400 mt-1">Track your job search performance</p>
                    </div>
                    <div className="mt-4 md:mt-0">
                        <select
                            value={timeRange}
                            onChange={(e) => setTimeRange(e.target.value)}
                            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                        >
                            <option value="7d" className="bg-slate-900">Last 7 days</option>
                            <option value="30d" className="bg-slate-900">Last 30 days</option>
                            <option value="90d" className="bg-slate-900">Last 90 days</option>
                        </select>
                    </div>
                </motion.div>

                {/* Stats Grid */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
                >
                    {stats.map((stat, index) => (
                        <div key={stat.label} className="glass-card p-5">
                            <div className="flex items-center justify-between mb-3">
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                    <stat.icon className="w-5 h-5 text-white" />
                                </div>
                                <div className={`flex items-center gap-1 text-sm ${stat.changeType === 'positive' ? 'text-green-400' : 'text-red-400'
                                    }`}>
                                    {stat.changeType === 'positive' ? (
                                        <TrendingUp className="w-4 h-4" />
                                    ) : (
                                        <TrendingDown className="w-4 h-4" />
                                    )}
                                    {Math.abs(stat.change)}%
                                </div>
                            </div>
                            <p className="text-2xl font-bold text-white">{stat.value}</p>
                            <p className="text-sm text-slate-400">{stat.label}</p>
                        </div>
                    ))}
                </motion.div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Chart */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="lg:col-span-2 glass-card p-6"
                    >
                        <h2 className="text-lg font-semibold text-white mb-6">Weekly Activity</h2>
                        <div className="flex items-end gap-2 h-48">
                            {weeklyData.map((day, index) => (
                                <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                                    <div className="w-full flex flex-col gap-1">
                                        <div
                                            className="w-full bg-primary/20 rounded-t"
                                            style={{ height: `${(day.views / maxViews) * 120}px` }}
                                        >
                                            <div
                                                className="w-full bg-gradient-to-t from-primary to-ai rounded-t transition-all"
                                                style={{ height: `${(day.applications / day.views) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                    <span className="text-xs text-slate-400">{day.day}</span>
                                </div>
                            ))}
                        </div>
                        <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-white/10">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded bg-gradient-to-r from-primary to-ai" />
                                <span className="text-sm text-slate-400">Applications</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded bg-primary/20" />
                                <span className="text-sm text-slate-400">Profile Views</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Recent Activity */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glass-card p-6"
                    >
                        <h2 className="text-lg font-semibold text-white mb-4">Recent Activity</h2>
                        <div className="space-y-4">
                            {recentActivity.map((activity, index) => (
                                <div key={index} className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-white truncate">{activity.title}</p>
                                        <p className="text-xs text-slate-500">{activity.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Skills Match Analysis */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="glass-card p-6 mt-6"
                >
                    <h2 className="text-lg font-semibold text-white mb-6">Skills in Demand</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { skill: 'React', demand: 92, match: true },
                            { skill: 'TypeScript', demand: 88, match: true },
                            { skill: 'Node.js', demand: 76, match: true },
                            { skill: 'AWS', demand: 71, match: false },
                            { skill: 'Python', demand: 68, match: false },
                            { skill: 'Docker', demand: 64, match: true },
                            { skill: 'GraphQL', demand: 58, match: false },
                            { skill: 'Kubernetes', demand: 52, match: false },
                        ].map((item) => (
                            <div key={item.skill} className="p-4 rounded-xl bg-white/5">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="font-medium text-white">{item.skill}</span>
                                    {item.match && (
                                        <span className="text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">
                                            You have this
                                        </span>
                                    )}
                                </div>
                                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full ${item.match ? 'bg-primary' : 'bg-slate-600'}`}
                                        style={{ width: `${item.demand}%` }}
                                    />
                                </div>
                                <p className="text-xs text-slate-400 mt-1">{item.demand}% of jobs require this</p>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </>
    );
}
