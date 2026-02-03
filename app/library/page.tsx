'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    FileText,
    Download,
    Trash2,
    ArrowLeft,
    Clock,
    User,
    Briefcase,
    HardDrive,
    Plus,
    RefreshCw,
    AlertCircle,
    CheckCircle,
    FileEdit,
    Mic
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useResumeStore } from '@/lib/store';

import { useResultStore } from '@/lib/store/result';
import { Trophy, TrendingUp, Activity, Calendar, History } from 'lucide-react';
import Header from '@/components/layout/Header';


interface ResumeEntry {
    id: string;
    originalName: string;
    savedName: string;
    fileSize: number;
    fileType: string;
    uploadedAt: string;
    profileName: string;
    profileTitle: string;
    downloadUrl: string;
}

function DashboardAnalytics() {
    const { getAverageScore, getWinRate, results } = useResultStore();
    const avgScore = getAverageScore();
    const winRate = getWinRate();
    const totalSims = results.length;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 flex items-center gap-4 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                    <Trophy className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm text-muted-foreground">Offer Rate</p>
                    <h3 className="text-2xl font-bold">{winRate}%</h3>
                </div>
            </div>

            <div className="glass-card p-6 flex items-center gap-4 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm text-muted-foreground">Avg. Score</p>
                    <h3 className="text-2xl font-bold">{avgScore}/100</h3>
                </div>
            </div>

            <div className="glass-card p-6 flex items-center gap-4 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400">
                    <Activity className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm text-muted-foreground">Simulations</p>
                    <h3 className="text-2xl font-bold">{totalSims}</h3>
                </div>
            </div>
        </div>
    );
}

function HistoryTable() {
    const { results } = useResultStore();

    if (results.length === 0) {
        return (
            <div className="glass-card p-8 text-center text-muted-foreground border-dashed">
                <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No simulation history yet. Start your first gauntlet!</p>
            </div>
        );
    }

    return (
        <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-white/5 uppercase text-xs text-muted-foreground">
                        <tr>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Role</th>
                            <th className="px-6 py-4">Score</th>
                            <th className="px-6 py-4">Verdict</th>
                            <th className="px-6 py-4">Feedback</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {results.slice(0, 5).map((result) => (
                            <tr key={result.id} className="hover:bg-white/5 transition-colors">
                                <td className="px-6 py-4 font-mono text-xs text-gray-400">
                                    {new Date(result.date).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 font-medium text-white">{result.role}</td>
                                <td className="px-6 py-4">
                                    <span className={`font-bold ${result.score >= 70 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                        {result.score}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${result.verdict.includes('HIRE')
                                        ? 'bg-emerald-500/10 text-emerald-500'
                                        : 'bg-red-500/10 text-red-500'
                                        }`}>
                                        {result.verdict.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-gray-400 max-w-xs truncate">
                                    {result.feedbackSummary}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default function LibraryPage() {
    const router = useRouter();
    const { setResumeData, setProcessing, setError: setStoreError } = useResumeStore();
    const [resumes, setResumes] = useState<ResumeEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [startingInterviewId, setStartingInterviewId] = useState<string | null>(null);
    const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const fetchResumes = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/resumes');
            const result = await response.json();

            if (result.success) {
                setResumes(result.data.resumes);
            } else {
                setError(result.error || 'Failed to load resumes');
            }
        } catch (err) {
            setError('Failed to connect to server');
        } finally {
            setIsLoading(false);
        }
    };

    // Handle direct file upload on library page
    const handleUploadNew = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.pdf,.docx,.doc,.txt';
        input.onchange = async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (!file) return;

            showNotification('success', 'Uploading resume...');
            setProcessing(true);

            try {
                const formData = new FormData();
                formData.append('file', file);

                // Upload file
                const uploadResponse = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData,
                });

                if (!uploadResponse.ok) {
                    throw new Error('Failed to upload file');
                }

                const uploadResult = await uploadResponse.json();
                const { extractedText, base64, mimeType } = uploadResult.data;

                // Parse resume
                const payload: any = {};
                if (extractedText && extractedText.trim().length > 50) {
                    payload.text = extractedText;
                } else if (base64) {
                    payload.base64 = base64;
                    payload.mimeType = mimeType;
                }

                const parseResponse = await fetch('/api/resume', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });

                const parseResult = await parseResponse.json();

                if (parseResult.success && parseResult.data) {
                    setResumeData(parseResult.data);
                    showNotification('success', 'Resume parsed! Opening editor...');
                    // Navigate to resume page with template selection
                    router.push('/dashboard/resume');
                } else {
                    throw new Error(parseResult.error || 'Failed to parse resume');
                }
            } catch (err) {
                console.error('Upload error:', err);
                showNotification('error', 'Failed to upload resume: ' + (err instanceof Error ? err.message : 'Unknown error'));
            } finally {
                setProcessing(false);
            }
        };
        input.click();
    };

    useEffect(() => {
        fetchResumes();
    }, []);

    const handleDownload = (resume: ResumeEntry) => {
        // Create a direct download link
        const link = document.createElement('a');
        link.href = resume.downloadUrl;
        link.download = resume.originalName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showNotification('success', `Downloading ${resume.originalName}`);
    };

    const handleDelete = async (resume: ResumeEntry) => {
        if (!confirm(`Are you sure you want to delete "${resume.originalName}"?`)) {
            return;
        }

        setDeletingId(resume.id);
        try {
            const response = await fetch(`/api/resumes/${resume.id}`, {
                method: 'DELETE'
            });
            const result = await response.json();

            if (result.success) {
                setResumes(prev => prev.filter(r => r.id !== resume.id));
                showNotification('success', 'Resume deleted successfully');
            } else {
                showNotification('error', result.error || 'Failed to delete resume');
            }
        } catch (err) {
            showNotification('error', 'Failed to delete resume');
        } finally {
            setDeletingId(null);
        }
    };

    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 3000);
    };

    const handleStartInterview = async (resume: ResumeEntry) => {
        setStartingInterviewId(resume.id);
        showNotification('success', 'Loading resume for interview...');

        try {
            // 1. Get text from stored resume
            const response = await fetch(`/api/resumes/${resume.id}/parse`);
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.error || 'Failed to load resume');
            }

            const { text } = result.data;

            // 2. Parse the text
            const parseResponse = await fetch('/api/resume', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text }),
            });

            const parseResult = await parseResponse.json();

            if (!parseResponse.ok || !parseResult.success) {
                throw new Error(parseResult.error || 'Failed to parse resume');
            }

            // 3. Set resume data in store and navigate to simulation hub
            setResumeData(parseResult.data);
            router.push('/dashboard/simulation');
        } catch (err) {
            showNotification('error', err instanceof Error ? err.message : 'Failed to start interview');
        } finally {
            setStartingInterviewId(null);
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getFileIcon = (fileType: string) => {
        if (fileType.includes('pdf')) return '📄';
        if (fileType.includes('word')) return '📝';
        return '📃';
    };

    return (
        <div className="min-h-screen bg-background transition-colors duration-300">
            {/* Header */}
            <Header />

            {/* Main Content */}
            <main className="pt-24 pb-12 px-4">
                <div className="max-w-6xl mx-auto space-y-12">

                    {/* SECTION 1: ANALYTICS DASHBOARD */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold flex items-center gap-2">
                                <Activity className="w-5 h-5 text-primary" />
                                Performance Overview
                            </h2>
                        </div>
                        <DashboardAnalytics />
                    </div>

                    {/* SECTION 2: RECENT HISTORY */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold flex items-center gap-2">
                                <Clock className="w-5 h-5 text-primary" />
                                Recent Simulations
                            </h2>
                        </div>
                        <HistoryTable />
                    </div>

                    {/* SECTION 3: RESUME LIBRARY */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between border-t border-glass-border pt-8">
                            <h2 className="text-xl font-semibold flex items-center gap-2">
                                <FileText className="w-5 h-5 text-primary" />
                                Resume Library
                            </h2>
                        </div>

                        {/* Loading State for Resumes */}
                        {isLoading && (
                            <div className="text-center py-20">
                                <RefreshCw className="w-8 h-8 mx-auto mb-4 animate-spin text-primary" />
                                <p className="text-muted-foreground">Loading your resumes...</p>
                            </div>
                        )}

                        {/* Error State */}
                        {error && !isLoading && (
                            <div className="text-center py-20">
                                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/20 flex items-center justify-center">
                                    <AlertCircle className="w-8 h-8 text-red-400" />
                                </div>
                                <h2 className="text-xl font-semibold mb-2 text-foreground">Failed to Load Resumes</h2>
                                <p className="text-muted-foreground mb-6">{error}</p>
                                <button onClick={fetchResumes} className="btn-secondary">
                                    Try Again
                                </button>
                            </div>
                        )}

                        {/* Empty State */}
                        {!isLoading && !error && resumes.length === 0 && (
                            <div className="text-center py-20">
                                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-accent-purple/20 to-accent-pink/20 flex items-center justify-center">
                                    <FileText className="w-10 h-10 text-accent-purple" />
                                </div>
                                <h2 className="text-2xl font-bold mb-2 text-foreground">No Resumes Yet</h2>
                                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                                    Upload your first resume to get started with AI-powered interview practice.
                                </p>
                                <Link href="/dashboard/resume">
                                    <button className="btn-primary">
                                        <Plus className="w-5 h-5 mr-2 inline" />
                                        Upload Your First Resume
                                    </button>
                                </Link>
                            </div>
                        )}

                        {/* Resume Grid */}
                        {!isLoading && !error && resumes.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <AnimatePresence>
                                    {resumes.map((resume, index) => (
                                        <motion.div
                                            key={resume.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="glass-card p-5 hover:border-primary/40 transition-all group bg-card flex flex-col"
                                        >
                                            {/* File Icon & Name */}
                                            <div className="flex items-start gap-3 mb-4">
                                                <div className="text-3xl p-2 bg-white/5 rounded-lg">{getFileIcon(resume.fileType)}</div>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="font-medium truncate text-lg text-white" title={resume.originalName}>
                                                        {resume.originalName}
                                                    </h3>
                                                    <p className="text-xs text-muted-foreground truncate flex items-center gap-2 mt-1">
                                                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500/50"></span>
                                                        Ready for Simulation
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Profile Info */}
                                            <div className="space-y-3 mb-6 text-sm flex-1">
                                                <div className="p-3 rounded-lg bg-white/5 space-y-2">
                                                    <div className="flex items-center gap-2 text-gray-300">
                                                        <User className="w-4 h-4 text-indigo-400" />
                                                        <span className="truncate font-medium">{resume.profileName}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-gray-400">
                                                        <Briefcase className="w-4 h-4 text-blue-400" />
                                                        <span className="truncate">{resume.profileTitle}</span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-gray-500 px-1">
                                                    <Clock className="w-3 h-3" />
                                                    <span>Added {formatDate(resume.uploadedAt)}</span>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex flex-col gap-3 mt-auto">
                                                {/* Primary: Start Simulation */}
                                                <button
                                                    onClick={() => handleStartInterview(resume)}
                                                    disabled={startingInterviewId === resume.id}
                                                    className="w-full btn-glow py-3 flex items-center justify-center gap-2 text-sm font-semibold relative overflow-hidden"
                                                >

                                                    {startingInterviewId === resume.id ? (
                                                        <>
                                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                                            <span>Initializing...</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                                                            <Mic className="w-4 h-4" />
                                                            Start Simulation
                                                        </>
                                                    )}
                                                </button>

                                                {/* Secondary Actions Row */}
                                                <div className="flex gap-2">
                                                    <Link href={`/dashboard/resume?id=${resume.id}`} className="flex-1">
                                                        <button className="w-full btn-secondary py-2 flex items-center justify-center gap-2 text-xs hover:bg-white/10">
                                                            <FileEdit className="w-3.5 h-3.5" />
                                                            Edit
                                                        </button>
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDownload(resume)}
                                                        className="px-3 btn-secondary py-2 flex items-center justify-center hover:bg-white/10"
                                                        title="Download"
                                                    >
                                                        <Download className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(resume)}
                                                        disabled={deletingId === resume.id}
                                                        className={cn(
                                                            "px-3 rounded-lg transition-colors flex items-center justify-center",
                                                            deletingId === resume.id
                                                                ? "bg-gray-600 cursor-not-allowed"
                                                                : "bg-red-500/10 hover:bg-red-500/20 text-red-400"
                                                        )}
                                                        title="Delete"
                                                    >
                                                        {deletingId === resume.id ? (
                                                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                                        ) : (
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Notification Toast */}
            <AnimatePresence>
                {notification && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        className={cn(
                            "fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-3 rounded-lg flex items-center gap-2 shadow-lg",
                            notification.type === 'success'
                                ? "bg-green-500/90 text-white"
                                : "bg-red-500/90 text-white"
                        )}
                    >
                        {notification.type === 'success' ? (
                            <CheckCircle className="w-5 h-5" />
                        ) : (
                            <AlertCircle className="w-5 h-5" />
                        )}
                        {notification.message}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
