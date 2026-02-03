'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
    FileText,
    Mic,
    Target,
    BarChart3,
    Briefcase,
    Brain,
    Sparkles,
    CheckCircle,
    ArrowRight,
    Zap,
    Shield,
    Globe,
    Clock,
    Users
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const features = [
    {
        icon: FileText,
        title: 'AI Resume Builder',
        description: 'Create ATS-optimized resumes with AI-powered content suggestions. Our intelligent system analyzes job descriptions and tailors your resume for maximum impact.',
        color: 'from-blue-500 to-cyan-500',
        benefits: [
            '20+ professional templates',
            'Real-time ATS score',
            'AI content suggestions',
            'One-click PDF export',
        ],
    },
    {
        icon: Mic,
        title: 'Voice-First AI Interviews',
        description: 'Practice with our conversational AI interviewer that adapts to your responses. Get real-time feedback on your answers, tone, and communication style.',
        color: 'from-purple-500 to-pink-500',
        benefits: [
            'Natural voice interaction',
            'Adaptive questioning',
            'Real-time feedback',
            'Company-specific prep',
        ],
    },
    {
        icon: Target,
        title: 'Smart Job Matching',
        description: 'Our AI analyzes your skills, experience, and preferences to surface the most relevant opportunities from thousands of job listings.',
        color: 'from-green-500 to-emerald-500',
        benefits: [
            'Personalized recommendations',
            'Salary insights',
            'Company culture match',
            'Application tracking',
        ],
    },
    {
        icon: BarChart3,
        title: 'Performance Analytics',
        description: 'Track your interview performance over time. Identify strengths, pinpoint areas for improvement, and watch your confidence grow.',
        color: 'from-orange-500 to-red-500',
        benefits: [
            'Skill gap analysis',
            'Progress tracking',
            'Comparison benchmarks',
            'Personalized insights',
        ],
    },
    {
        icon: Brain,
        title: 'Adaptive Learning',
        description: 'Our AI learns from your responses and tailors future practice sessions to focus on areas where you need the most improvement.',
        color: 'from-indigo-500 to-purple-500',
        benefits: [
            'Personalized difficulty',
            'Weakness targeting',
            'Spaced repetition',
            'Memory optimization',
        ],
    },
    {
        icon: Briefcase,
        title: 'Career Management',
        description: 'Organize your job search with application tracking, interview scheduling, and follow-up reminders all in one place.',
        color: 'from-teal-500 to-cyan-500',
        benefits: [
            'Application tracker',
            'Interview calendar',
            'Follow-up reminders',
            'Notes & documents',
        ],
    },
];

// Alias for Building2 icon
const Building2 = Briefcase;

const stats = [
    { value: '50K+', label: 'Candidates Prepared', icon: Users },
    { value: '89%', label: 'Interview Success Rate', icon: CheckCircle },
    { value: '2.3x', label: 'Faster Job Placement', icon: Clock },
    { value: '500+', label: 'Companies Trust Us', icon: Building2 },
];

export default function FeaturesPage() {
    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            <Header />
            <div className="pt-32 pb-16">
                <div className="container mx-auto px-4">
                    {/* Hero */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center max-w-4xl mx-auto mb-20"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                            <Sparkles className="w-4 h-4" />
                            Powered by Advanced AI
                        </div>
                        <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
                            Everything You Need to
                            <span className="bg-gradient-to-r from-primary to-ai bg-clip-text text-transparent"> Land Your Dream Job</span>
                        </h1>
                        <p className="text-xl text-muted-foreground mb-8">
                            From resume building to interview mastery, our AI-powered platform gives you
                            the tools and confidence to succeed in today's competitive job market.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <Link
                                href="/signup"
                                className="px-8 py-3 bg-gradient-to-r from-primary to-ai text-white font-medium rounded-xl hover:opacity-90 transition-all flex items-center gap-2"
                            >
                                Get Started Free
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link
                                href="/pricing"
                                className="px-8 py-3 bg-secondary text-foreground font-medium rounded-xl border border-input hover:bg-secondary/80 transition-all"
                            >
                                View Pricing
                            </Link>
                        </div>
                    </motion.div>

                    {/* Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mb-20"
                    >
                        {stats.map((stat, index) => (
                            <div key={stat.label} className="text-center">
                                <div className="text-3xl md:text-4xl font-bold text-foreground mb-1">{stat.value}</div>
                                <div className="text-sm text-muted-foreground">{stat.label}</div>
                            </div>
                        ))}
                    </motion.div>

                    {/* Features Grid */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20 bg-background">
                        {features.map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-card border border-border rounded-xl p-8 hover:border-primary/50 transition-all shadow-sm"
                            >
                                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6`}>
                                    <feature.icon className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                                    {feature.title}
                                </h3>
                                <p className="text-muted-foreground mb-6">{feature.description}</p>
                                <ul className="space-y-2">
                                    {feature.benefits.map((benefit) => (
                                        <li key={benefit} className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                                            {benefit}
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>
                        ))}
                    </div>

                    {/* Why Choose Us */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-card border border-border rounded-xl p-12 text-center max-w-4xl mx-auto mb-20"
                    >
                        <h2 className="text-3xl font-bold text-foreground mb-6">Why Job Seekers Choose Intervue AI</h2>
                        <div className="grid md:grid-cols-3 gap-8">
                            <div>
                                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                                    <Zap className="w-6 h-6 text-primary" />
                                </div>
                                <h3 className="font-semibold text-foreground mb-2">Lightning Fast</h3>
                                <p className="text-sm text-muted-foreground">Get instant AI feedback and improve with every practice session.</p>
                            </div>
                            <div>
                                <div className="w-12 h-12 rounded-xl bg-ai/10 flex items-center justify-center mx-auto mb-4">
                                    <Shield className="w-6 h-6 text-ai" />
                                </div>
                                <h3 className="font-semibold text-foreground mb-2">Privacy First</h3>
                                <p className="text-sm text-muted-foreground">Your data is encrypted and never shared with third parties.</p>
                            </div>
                            <div>
                                <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                                    <Globe className="w-6 h-6 text-green-500" />
                                </div>
                                <h3 className="font-semibold text-foreground mb-2">Global Jobs</h3>
                                <p className="text-sm text-muted-foreground">Access opportunities from companies worldwide.</p>
                            </div>
                        </div>
                    </motion.div>

                    {/* CTA */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center"
                    >
                        <h2 className="text-3xl font-bold text-foreground mb-4">Ready to Accelerate Your Career?</h2>
                        <p className="text-muted-foreground mb-8">Join thousands of professionals who've landed their dream jobs.</p>
                        <Link
                            href="/signup"
                            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-ai text-white font-medium rounded-xl hover:opacity-90 transition-all text-lg"
                        >
                            Start Your Free Trial
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </motion.div>
                </div>
            </div>
            <Footer />
        </div>
    );
}
