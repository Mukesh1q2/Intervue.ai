'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
    Upload,
    Brain,
    Target,
    Briefcase,
    ArrowRight,
    CheckCircle,
    Sparkles,
    Play
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const steps = [
    {
        number: '01',
        icon: Upload,
        title: 'Upload Your Resume',
        description: 'Start by uploading your existing resume or build one from scratch using our AI-powered builder. Our system analyzes your experience and skills.',
        color: 'from-blue-500 to-cyan-500',
        features: ['ATS optimization', 'Skill extraction', 'Gap analysis'],
    },
    {
        number: '02',
        icon: Brain,
        title: 'Practice with AI',
        description: 'Our conversational AI interviewer conducts realistic mock interviews tailored to your target role. Get instant feedback on your responses.',
        color: 'from-purple-500 to-pink-500',
        features: ['Voice interaction', 'Real-time feedback', 'Unlimited practice'],
    },
    {
        number: '03',
        icon: Target,
        title: 'Track & Improve',
        description: 'Review your performance analytics, identify areas for improvement, and watch your confidence grow with each practice session.',
        color: 'from-green-500 to-emerald-500',
        features: ['Performance metrics', 'Progress tracking', 'Personalized tips'],
    },
    {
        number: '04',
        icon: Briefcase,
        title: 'Land Your Dream Job',
        description: 'Apply to jobs with confidence, knowing you\'re fully prepared. Track applications and get reminders for follow-ups.',
        color: 'from-orange-500 to-red-500',
        features: ['Job matching', 'Application tracking', 'Success insights'],
    },
];

const testimonials = [
    {
        quote: "Intervue AI helped me land my dream job at Google. The AI interview practice was incredibly realistic.",
        author: "Sarah K.",
        role: "Software Engineer at Google",
        rating: 5,
    },
    {
        quote: "I went from nervous mess to confident candidate in just two weeks. The feedback was spot-on.",
        author: "Michael R.",
        role: "Product Manager at Meta",
        rating: 5,
    },
    {
        quote: "The resume builder alone is worth it. My interview callback rate increased by 300%.",
        author: "Jennifer L.",
        role: "Data Scientist at Netflix",
        rating: 5,
    },
];

export default function HowItWorksPage() {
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
                            <span>Simple 4-Step Process</span>
                        </div>
                        <h1 className="text-5xl md:text-6xl font-bold mb-6">
                            Master Your Interview <br />
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-ai">
                                In 4 Simple Steps
                            </span>
                        </h1>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                            We've streamlined the process of interview preparation. Focus on what matters – your skills and confidence.
                        </p>
                        <div className="flex items-center justify-center gap-4">
                            <Link href="/signup">
                                <button className="px-8 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold flex items-center gap-2 transition-all shadow-lg shadow-primary/25">
                                    Start Free Trial <ArrowRight className="w-5 h-5" />
                                </button>
                            </Link>
                            <button className="px-8 py-3 rounded-xl bg-secondary/50 hover:bg-secondary text-foreground font-medium flex items-center gap-2 transition-all border border-border">
                                <Play className="w-4 h-4" /> Watch Demo
                            </button>
                        </div>
                    </motion.div>

                    {/* Steps */}
                    <div className="grid gap-8 mb-32 relative">
                        <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-gradient-to-b from-primary/50 to-transparent hidden lg:block" />

                        {steps.map((step, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                viewport={{ once: true }}
                                className="relative grid lg:grid-cols-[100px_1fr] gap-8"
                            >
                                <div className="hidden lg:flex flex-col items-center">
                                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg z-10 relative`}>
                                        <step.icon className="w-8 h-8 text-white" />
                                        <div className="absolute inset-0 bg-white/20 rounded-2xl animate-pulse" />
                                    </div>
                                </div>

                                <div className="bg-card border border-border p-8 rounded-3xl hover:border-primary/50 transition-all group">
                                    <div className="flex items-center lg:items-start justify-between mb-6">
                                        <div className="flex items-center gap-4 lg:hidden mb-4">
                                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg`}>
                                                <step.icon className="w-6 h-6 text-white" />
                                            </div>
                                            <span className="text-4xl font-bold text-muted-foreground/30">{step.number}</span>
                                        </div>
                                        <div className="hidden lg:block text-6xl font-bold text-muted-foreground/10 group-hover:text-primary/10 transition-colors">
                                            {step.number}
                                        </div>
                                    </div>

                                    <h3 className="text-2xl font-bold mb-4">{step.title}</h3>
                                    <p className="text-muted-foreground mb-6 text-lg">{step.description}</p>

                                    <div className="grid sm:grid-cols-3 gap-4">
                                        {step.features.map((feature, i) => (
                                            <div key={i} className="flex items-center gap-2 text-sm font-medium">
                                                <CheckCircle className="w-4 h-4 text-primary" />
                                                {feature}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Testimonials */}
                    <div className="bg-card/50 rounded-3xl p-12 border border-border">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl font-bold mb-4">Success Stories</h2>
                            <p className="text-muted-foreground">Join thousands of candidates who landed their dream jobs</p>
                        </div>
                        <div className="grid md:grid-cols-3 gap-8">
                            {testimonials.map((t, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    viewport={{ once: true }}
                                    className="bg-background p-6 rounded-2xl border border-border"
                                >
                                    <div className="flex gap-1 mb-4">
                                        {[...Array(t.rating)].map((_, i) => (
                                            <Sparkles key={i} className="w-4 h-4 text-yellow-500 fill-current" />
                                        ))}
                                    </div>
                                    <p className="text-muted-foreground mb-6">"{t.quote}"</p>
                                    <div>
                                        <div className="font-bold">{t.author}</div>
                                        <div className="text-sm text-primary">{t.role}</div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* CTA */}
                    <div className="mt-20 text-center">
                        <div className="inline-flex flex-col items-center bg-gradient-to-br from-primary/20 to-ai/20 p-12 rounded-3xl border border-primary/20">
                            <h2 className="text-3xl font-bold mb-4">Ready to Crack Your Interview?</h2>
                            <p className="text-muted-foreground mb-8 max-w-lg">
                                Join 50,000+ engineers practicing with Intervue AI daily.
                            </p>
                            <Link href="/signup">
                                <button className="px-8 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold flex items-center gap-2 transition-all shadow-lg shadow-primary/25">
                                    Get Started Now <ArrowRight className="w-5 h-5" />
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
}
