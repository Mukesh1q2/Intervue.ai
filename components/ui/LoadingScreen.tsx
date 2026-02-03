'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface LoadingScreenProps {
    text?: string;
}

export function LoadingScreen({ text = 'Loading...' }: LoadingScreenProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950">
            {/* Background gradient */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-ai/10 rounded-full blur-3xl animate-pulse" />
            </div>

            <div className="relative z-10 text-center">
                {/* Logo Animation */}
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    className="mb-6"
                >
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-ai flex items-center justify-center mx-auto">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        >
                            <Sparkles className="w-8 h-8 text-white" />
                        </motion.div>
                    </div>
                </motion.div>

                {/* Loading Text */}
                <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-white font-medium mb-4"
                >
                    {text}
                </motion.p>

                {/* Loading Bar */}
                <div className="w-48 h-1 bg-slate-800 rounded-full mx-auto overflow-hidden">
                    <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: '100%' }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
                        className="h-full w-1/2 bg-gradient-to-r from-primary to-ai rounded-full"
                    />
                </div>
            </div>
        </div>
    );
}

// Skeleton components for content loading
export function SkeletonCard() {
    return (
        <div className="glass-card p-6 animate-pulse">
            <div className="h-4 bg-slate-700 rounded w-3/4 mb-3" />
            <div className="h-3 bg-slate-700 rounded w-1/2 mb-2" />
            <div className="h-3 bg-slate-700 rounded w-2/3" />
        </div>
    );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
    return (
        <div className="space-y-4">
            {[...Array(count)].map((_, i) => (
                <SkeletonCard key={i} />
            ))}
        </div>
    );
}

export function SkeletonProfile() {
    return (
        <div className="glass-card p-8 animate-pulse">
            <div className="flex gap-6">
                <div className="w-32 h-32 bg-slate-700 rounded-2xl" />
                <div className="flex-1">
                    <div className="h-6 bg-slate-700 rounded w-1/3 mb-3" />
                    <div className="h-4 bg-slate-700 rounded w-1/4 mb-4" />
                    <div className="grid grid-cols-4 gap-4">
                        <div className="h-3 bg-slate-700 rounded" />
                        <div className="h-3 bg-slate-700 rounded" />
                        <div className="h-3 bg-slate-700 rounded" />
                        <div className="h-3 bg-slate-700 rounded" />
                    </div>
                </div>
            </div>
        </div>
    );
}
