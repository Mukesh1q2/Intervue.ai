
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    FolderKanban,
    ExternalLink,
    Calendar,
    Building2,
    MapPin,
    Bookmark,
    Trash2,
    MoreVertical,
    CheckCircle2,
    PenTool,
    Loader2,
    MessageSquarePlus,
    Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { toast } from 'sonner';

// Type definitions matching DB/API
interface ComposerApplication {
    id: string;
    status: string;
    notes: string | null;
    applied_at?: string; // mapped from updatedAt
    jobId: string;
    job: {
        id: string;
        title: string;
        company: string;
        location: string | null;
        type: string | null;
        link: string | null;
        source: string | null;
    };
    updatedAt: string;
}

export default function ComposerPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'applications' | 'saved'>('applications');
    const [applications, setApplications] = useState<ComposerApplication[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Fetch Applications
    const fetchApplications = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/applications');
            if (res.status === 401) {
                window.location.href = '/api/auth/signin';
                return;
            }
            const result = await res.json();
            if (result.success) {
                setApplications(result.data);
            }
        } catch (error) {
            console.error("Failed to load applications:", error);
            toast.error("Failed to load your applications");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    // Filter Logic
    const activeApps = applications.filter(app => app.status !== 'SAVED');
    const savedApps = applications.filter(app => app.status === 'SAVED');

    // Actions
    const updateStatus = async (id: string, newStatus: string) => {
        // Optimistic update
        setApplications(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));

        try {
            await fetch(`/api/applications/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            toast.success("Status updated");
        } catch (error) {
            toast.error("Failed to update status");
            fetchApplications(); // Revert on error
        }
    };

    const removeApplication = async (id: string) => {
        if (!confirm("Are you sure you want to remove this application?")) return;

        setApplications(prev => prev.filter(a => a.id !== id));
        try {
            await fetch(`/api/applications/${id}`, { method: 'DELETE' });
            toast.success("Application removed");
        } catch (error) {
            toast.error("Failed to remove");
            fetchApplications();
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground p-4 md:p-8 max-w-7xl mx-auto">
            {/* COMPOSER HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/20">
                        <PenTool className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-muted-foreground">
                            Composer
                        </h1>
                        <p className="text-muted-foreground text-sm flex items-center gap-2">
                            Your Application Command Center
                        </p>
                    </div>
                </div>

                <div className="flex bg-secondary/50 p-1 rounded-lg border border-border/5 backdrop-blur-sm">
                    <button
                        onClick={() => setActiveTab('applications')}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'applications'
                            ? 'bg-primary text-primary-foreground shadow-lg'
                            : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                            }`}
                    >
                        Active ({activeApps.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('saved')}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'saved'
                            ? 'bg-primary text-primary-foreground shadow-lg'
                            : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                            }`}
                    >
                        Saved ({savedApps.length})
                    </button>
                </div>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                </div>
            ) : (
                <AnimatePresence mode="wait">
                    {activeTab === 'applications' ? (
                        <motion.div
                            key="applications"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-6"
                        >
                            {activeApps.length === 0 ? (
                                <EmptyState
                                    icon={FolderKanban}
                                    title="Canvas is Empty"
                                    message="Scout has not sent any active applications yet. Start by applying."
                                    action={() => router.push('/jobs')}
                                    actionLabel="Ask Scout for Jobs"
                                />
                            ) : (
                                <div className="grid gap-4">
                                    {activeApps.map((app, idx) => (
                                        <ApplicationCard
                                            key={app.id}
                                            app={app}
                                            index={idx}
                                            onUpdateStatus={updateStatus}
                                            onRemove={removeApplication}
                                        />
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="saved"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-6"
                        >
                            {savedApps.length === 0 ? (
                                <EmptyState
                                    icon={Bookmark}
                                    title="No Saved Opportunities"
                                    message="Bookmark jobs with Scout to review them here."
                                    action={() => router.push('/jobs')}
                                    actionLabel="Browse Jobs"
                                />
                            ) : (
                                <div className="grid md:grid-cols-2 gap-4">
                                    {savedApps.map((app, idx) => (
                                        <SavedJobCard
                                            key={app.id}
                                            app={app}
                                            index={idx}
                                            onRemove={() => removeApplication(app.id)}
                                            onApply={() => updateStatus(app.id, 'APPLIED')}
                                        />
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            )}
        </div>
    );
}

function ApplicationCard({ app, index, onUpdateStatus, onRemove }: {
    app: ComposerApplication;
    index: number;
    onUpdateStatus: (id: string, status: string) => void;
    onRemove: (id: string) => void;
}) {
    const getStatusColor = (status: string) => {
        const s = status.toUpperCase();
        if (s === 'APPLIED') return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
        if (s === 'INTERVIEWING') return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
        if (s === 'OFFER') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
        if (s === 'REJECTED') return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
        return 'bg-slate-800 text-slate-400 border-slate-700';
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-card/50 border border-border/50 rounded-xl p-5 hover:border-primary/30 transition-all group backdrop-blur-sm"
        >
            <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                <div className="flex gap-4">
                    <div className="w-12 h-12 bg-secondary/50 rounded-lg flex items-center justify-center border border-border/50 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                        <Building2 className="w-6 h-6 text-muted-foreground group-hover:text-primary" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                            <Link href={`/jobs/${app.job.id}`}>{app.job.title}</Link>
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>{app.job.company}</span>
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {app.job.location || 'Remote'}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    {/* Status Dropdown */}
                    <div className="relative">
                        <select
                            value={app.status.toUpperCase()}
                            onChange={(e) => onUpdateStatus(app.id, e.target.value)}
                            className={`appearance-none pl-3 pr-8 py-1.5 rounded-lg border text-xs font-bold tracking-wider focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer ${getStatusColor(app.status)}`}
                        >
                            <option value="APPLIED">APPLIED</option>
                            <option value="INTERVIEWING">INTERVIEWING</option>
                            <option value="OFFER">OFFER</option>
                            <option value="REJECTED">REJECTED</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-current opacity-50">
                            <MoreVertical className="h-3 w-3" />
                        </div>
                    </div>

                    <button
                        onClick={() => onRemove(app.id)}
                        className="p-2 text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors ml-auto md:ml-0"
                        title="Archive"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Footer / Meta */}
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-border/50">
                <div className="flex items-center gap-4">
                    <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        Updated {new Date(app.updatedAt).toLocaleDateString()}
                    </div>
                    {/* Draft Message Button - Placeholder for Future Composer Feature */}
                    {/* <button className="text-xs flex items-center gap-1 text-slate-400 hover:text-indigo-400 transition-colors">
                         <MessageSquarePlus className="w-3.5 h-3.5" />
                         Draft Follow-up
                     </button> */}
                </div>

                {app.job.link && (
                    <a
                        href={app.job.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-primary hover:text-primary-hover flex items-center gap-1"
                    >
                        External Portal <ExternalLink className="w-3 h-3" />
                    </a>
                )}
            </div>
        </motion.div>
    );
}

function SavedJobCard({ app, index, onRemove, onApply }: { app: ComposerApplication, index: number, onRemove: () => void, onApply: () => void }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="bg-card/50 border border-border/50 rounded-xl p-5 hover:bg-card/80 hover:border-primary/30 transition-all relative group"
        >
            <div className="absolute top-4 right-4 flex gap-2">
                <button
                    onClick={onRemove}
                    className="p-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>

            <Link href={`/jobs/${app.job.id}`} className="block">
                <h3 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors pr-10">{app.job.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{app.job.company}</p>

                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                    <MapPin className="w-3 h-3" />
                    {app.job.location || 'Remote'}
                    <span className="mx-1">•</span>
                    <span className="px-1.5 py-0.5 rounded border border-border/50 bg-secondary/50 text-muted-foreground">
                        {app.job.type || 'Full-time'}
                    </span>
                </div>
            </Link>

            <button
                onClick={onApply}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-2"
            >
                Move to Applied
            </button>
        </motion.div>
    );
}

function EmptyState({ icon: Icon, title, message, action, actionLabel }: any) {
    return (
        <div className="text-center py-20 bg-white/5 rounded-xl border border-white/10 border-dashed flex flex-col items-center">
            <div className="p-4 bg-white/5 rounded-full mb-4">
                <Icon className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-medium text-slate-300">{title}</h3>
            <p className="text-slate-500 mt-1 mb-6 max-w-sm">{message}</p>
            <button
                onClick={action}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition-colors shadow-lg shadow-indigo-500/20"
            >
                {actionLabel}
            </button>
        </div>
    );
}
