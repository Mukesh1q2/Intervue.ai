'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    FileText,
    Target,
    BookOpen,
    Search,
    ChevronRight,
    Users,
} from 'lucide-react';
import { JobRecommendations } from './components/JobRecommendations';
import { ReadinessChart } from './components/ReadinessChart';
import { ActivityFeed } from './components/ActivityFeed';

export default function DashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login?callbackUrl=/dashboard');
        }
    }, [status, router]);

    if (status === 'loading') { // Or !session if we want to be strict, but loading handles initial client state
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            </div>
        );
    }

    if (!session) return null;

    const firstName = session.user?.name?.split(' ')[0] || 'Visionary';

    const quickActions = [
        {
            icon: FileText,
            title: 'Resume Studio',
            href: '/dashboard/resume',
            color: 'bg-blue-500/10 text-blue-500'
        },
        {
            icon: Target,
            title: 'Mock Interview',
            href: '/dashboard/interview',
            color: 'bg-purple-500/10 text-purple-500'
        },
        {
            icon: BookOpen,
            title: 'Skill Assessment',
            href: '/dashboard/simulation',
            color: 'bg-orange-500/10 text-orange-500'
        },
        {
            icon: Users,
            title: 'Peer Pricing',
            href: '/pricing', // Placeholder for now
            color: 'bg-emerald-500/10 text-emerald-500'
        }
    ];

    return (
        <div className="min-h-screen bg-background transition-colors duration-300">
// Header removed
            <main className="container mx-auto px-4 pt-8 pb-12 max-w-7xl">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500">{firstName}</span>
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Your command center for career acceleration.
                        </p>
                    </motion.div>

                    <div className="flex gap-2">
                        <Link href="/dashboard/resume">
                            <button className="px-5 py-2.5 bg-primary text-primary-foreground font-medium rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
                                New Resume
                            </button>
                        </Link>
                    </div>
                </div>

                {/* Dashboard Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                    {/* LEFT COLUMN (Wide): Stats & Jobs */}
                    <div className="lg:col-span-8 space-y-6">

                        {/* Quick Actions Grid */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="grid grid-cols-2 md:grid-cols-4 gap-4"
                        >
                            {quickActions.map((action, i) => (
                                <Link key={i} href={action.href} className="group p-4 bg-card border border-border rounded-2xl hover:border-primary/50 transition-all shadow-sm">
                                    <div className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                                        <action.icon className="w-5 h-5" />
                                    </div>
                                    <h3 className="font-semibold text-foreground text-sm">{action.title}</h3>
                                </Link>
                            ))}
                        </motion.div>

                        {/* Recent Job Matches (The "Live" Widget) */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-card border border-border rounded-2xl p-6 shadow-sm"
                        >
                            <JobRecommendations />
                        </motion.div>

                    </div>

                    {/* RIGHT COLUMN (Narrow): Readiness & Activity */}
                    <div className="lg:col-span-4 space-y-6">

                        {/* Readiness Score Card */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-card border border-border rounded-2xl p-6 shadow-sm relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-8 -mt-8" />
                            <h3 className="font-semibold text-foreground mb-4">Interview Readiness</h3>
                            <ReadinessChart />
                        </motion.div>

                        {/* Activity Feed */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-card border border-border rounded-2xl p-6 shadow-sm"
                        >
                            <ActivityFeed />
                            <Link href="/dashboard/profile" className="text-primary hover:underline text-sm font-medium text-muted-foreground hover:text-primary transition-colors border-t border-border pt-4">
                                View Full History
                            </Link>
                        </motion.div>

                    </div>
                </div>
            </main>
        </div>
    );
}
