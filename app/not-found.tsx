'use client';

import Link from 'next/link';
import { Home, Search, ArrowLeft, Sparkles } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-ai/10 rounded-full blur-3xl" />
            </div>

            <div className="text-center relative z-10 animate-in fade-in zoom-in duration-500 slide-in-from-bottom-4">
                {/* 404 Number */}
                <div className="mb-8 hover:scale-105 transition-transform duration-300">
                    <div className="text-[150px] md:text-[200px] font-bold leading-none bg-gradient-to-r from-primary via-ai to-purple-500 bg-clip-text text-transparent select-none">
                        404
                    </div>
                </div>

                {/* Icon */}
                <div className="mb-6 animate-in slide-in-from-bottom-8 fade-in duration-700 delay-150 fill-mode-backwards">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-ai/20 flex items-center justify-center mx-auto">
                        <Sparkles className="w-8 h-8 text-primary animate-pulse" />
                    </div>
                </div>

                {/* Message */}
                <div className="animate-in slide-in-from-bottom-8 fade-in duration-700 delay-200 fill-mode-backwards">
                    <h1 className="text-2xl md:text-3xl font-bold text-white mb-3">
                        Page Not Found
                    </h1>
                    <p className="text-slate-400 mb-8 max-w-md mx-auto">
                        The page you're looking for doesn't exist or has been moved.
                        Let's get you back on track.
                    </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in slide-in-from-bottom-8 fade-in duration-700 delay-300 fill-mode-backwards">
                    <Link
                        href="/"
                        className="px-6 py-3 bg-gradient-to-r from-primary to-ai text-white font-medium rounded-xl hover:opacity-90 transition-all flex items-center gap-2 group"
                    >
                        <Home className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        Go Home
                    </Link>
                    <Link
                        href="/jobs"
                        className="px-6 py-3 bg-white/5 text-white font-medium rounded-xl border border-white/10 hover:bg-white/10 transition-all flex items-center gap-2 group"
                    >
                        <Search className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        Browse Jobs
                    </Link>
                </div>

                {/* Back Link */}
                <div className="mt-8 animate-in fade-in duration-1000 delay-500 fill-mode-backwards">
                    <button
                        onClick={() => window.history.back()}
                        className="text-slate-500 hover:text-white transition-colors flex items-center gap-2 mx-auto group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        Go back
                    </button>
                </div>
            </div>
        </div>
    );
}

