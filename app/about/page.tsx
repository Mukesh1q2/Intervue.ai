'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
    Heart,
    Target,
    Users,
    Sparkles,
    ArrowRight,
    Linkedin,
    Twitter,
    Github
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const values = [
    {
        icon: Heart,
        title: 'Candidate First',
        description: 'Every feature we build starts with one question: How does this help job seekers succeed?',
    },
    {
        icon: Target,
        title: 'Continuous Innovation',
        description: 'We leverage cutting-edge AI to give you tools that were impossible just a few years ago.',
    },
    {
        icon: Users,
        title: 'Inclusive Access',
        description: 'Quality career tools shouldn\'t be reserved for the privileged few. We\'re democratizing opportunity.',
    },
];

const team = [
    {
        name: 'Alex Chen',
        role: 'CEO & Co-founder',
        bio: 'Former Google ML Engineer. Passionate about using AI to level the playing field.',
        image: '/team/alex.jpg',
        social: { linkedin: '#', twitter: '#' },
    },
    {
        name: 'Sarah Martinez',
        role: 'CTO & Co-founder',
        bio: 'Ex-Meta engineer. 10+ years building scalable applications.',
        image: '/team/sarah.jpg',
        social: { linkedin: '#', github: '#' },
    },
    {
        name: 'David Kim',
        role: 'Head of Product',
        bio: 'Former recruiter turned product manager. Brings insider knowledge to every feature.',
        image: '/team/david.jpg',
        social: { linkedin: '#', twitter: '#' },
    },
];

export default function AboutPage() {
    return (
        <>
            <Header />
            <div className="min-h-screen pt-24 pb-16">
                <div className="container mx-auto px-4">
                    {/* Hero */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center max-w-4xl mx-auto mb-20"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                            <Sparkles className="w-4 h-4" />
                            Our Story
                        </div>
                        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
                            Making Job Hunting
                            <span className="bg-gradient-to-r from-primary to-ai bg-clip-text text-transparent"> Less Painful</span>
                        </h1>
                        <p className="text-xl text-slate-400">
                            We've been there. The endless applications, the silence, the self-doubt.
                            That's why we built Intervue AI — to give every candidate the preparation
                            and confidence they deserve.
                        </p>
                    </motion.div>

                    {/* Mission */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="glass-card p-12 text-center max-w-4xl mx-auto mb-20"
                    >
                        <h2 className="text-2xl font-bold text-white mb-4">Our Mission</h2>
                        <p className="text-lg text-slate-300">
                            To democratize access to world-class interview preparation, helping millions
                            of job seekers present their best selves and land careers that transform their lives.
                        </p>
                    </motion.div>

                    {/* Values */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="mb-20"
                    >
                        <h2 className="text-3xl font-bold text-white text-center mb-12">What We Stand For</h2>
                        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                            {values.map((value, index) => (
                                <div key={value.title} className="glass-card p-8 text-center">
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-ai flex items-center justify-center mx-auto mb-6">
                                        <value.icon className="w-7 h-7 text-white" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-3">{value.title}</h3>
                                    <p className="text-slate-400">{value.description}</p>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Team */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="mb-20"
                    >
                        <h2 className="text-3xl font-bold text-white text-center mb-4">Meet the Team</h2>
                        <p className="text-slate-400 text-center mb-12 max-w-2xl mx-auto">
                            A small team with big ambitions, united by the belief that everyone deserves
                            a fair shot at their dream job.
                        </p>
                        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                            {team.map((member, index) => (
                                <div key={member.name} className="glass-card p-6 text-center">
                                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-ai/20 mx-auto mb-4 flex items-center justify-center text-3xl font-bold text-primary">
                                        {member.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <h3 className="text-lg font-bold text-white">{member.name}</h3>
                                    <p className="text-primary text-sm mb-3">{member.role}</p>
                                    <p className="text-slate-400 text-sm mb-4">{member.bio}</p>
                                    <div className="flex justify-center gap-3">
                                        {member.social.linkedin && (
                                            <a href={member.social.linkedin} className="text-slate-500 hover:text-primary transition-colors">
                                                <Linkedin className="w-5 h-5" />
                                            </a>
                                        )}
                                        {member.social.twitter && (
                                            <a href={member.social.twitter} className="text-slate-500 hover:text-primary transition-colors">
                                                <Twitter className="w-5 h-5" />
                                            </a>
                                        )}
                                        {member.social.github && (
                                            <a href={member.social.github} className="text-slate-500 hover:text-primary transition-colors">
                                                <Github className="w-5 h-5" />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="glass-card p-12 max-w-4xl mx-auto mb-20"
                    >
                        <h2 className="text-2xl font-bold text-white text-center mb-8">Our Impact</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                            <div className="text-center">
                                <div className="text-4xl font-bold text-primary mb-1">50K+</div>
                                <div className="text-sm text-slate-400">Users Helped</div>
                            </div>
                            <div className="text-center">
                                <div className="text-4xl font-bold text-ai mb-1">1M+</div>
                                <div className="text-sm text-slate-400">Interviews Practiced</div>
                            </div>
                            <div className="text-center">
                                <div className="text-4xl font-bold text-green-400 mb-1">89%</div>
                                <div className="text-sm text-slate-400">Success Rate</div>
                            </div>
                            <div className="text-center">
                                <div className="text-4xl font-bold text-orange-400 mb-1">30+</div>
                                <div className="text-sm text-slate-400">Countries</div>
                            </div>
                        </div>
                    </motion.div>

                    {/* CTA */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="text-center"
                    >
                        <h2 className="text-3xl font-bold text-white mb-4">Join Our Mission</h2>
                        <p className="text-slate-400 mb-8">
                            Whether you're a job seeker or want to join our team, we'd love to hear from you.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <Link
                                href="/signup"
                                className="px-8 py-3 bg-gradient-to-r from-primary to-ai text-white font-medium rounded-xl hover:opacity-90 transition-all flex items-center gap-2"
                            >
                                Start Free
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link
                                href="/contact?inquiry=careers"
                                className="px-8 py-3 bg-white/5 text-white font-medium rounded-xl border border-white/10 hover:bg-white/10 transition-all"
                            >
                                We're Hiring
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </div>
            <Footer />
        </>
    );
}
