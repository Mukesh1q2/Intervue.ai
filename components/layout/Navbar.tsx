'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Brain } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

export function Navbar() {
    return (
        <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-glass-border">
            <div className="max-w-7xl mx-auto px-6 py-4">
                <div className="flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-ai flex items-center justify-center relative overflow-hidden">
                            <Brain className="w-5 h-5 text-white relative z-10" />
                        </div>
                        <span className="text-xl font-bold gradient-text">Intervue AI</span>
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="hidden md:flex items-center gap-8"
                    >
                        <Link href="/#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</Link>
                        <Link href="/#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">How It Works</Link>
                        <Link href="/jobs" className="text-muted-foreground hover:text-foreground transition-colors">Jobs</Link>
                        <Link href="/dashboard/applications" className="text-muted-foreground hover:text-foreground transition-colors">Applications</Link>
                        <Link href="/library" className="text-muted-foreground hover:text-foreground transition-colors">Dashboard</Link>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-4"
                    >
                        <ThemeToggle />
                        <Link href="/resume">
                            <button className="btn-secondary hidden sm:inline-flex">Build Resume</button>
                        </Link>
                        <Link href="/simulation">
                            <button className="btn-primary">Start Interview</button>
                        </Link>
                    </motion.div>
                </div>
            </div>
        </nav>
    );
}
