'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge'; // key assumption: shadcn badge exists or I use tailwind
import { formatDistanceToNow } from 'date-fns';
import { Mail, Linkedin, ChevronRight, Check, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Rudimentary Badge if not available
function StatusBadge({ status }: { status: string }) {
    const styles: any = {
        draft: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
        sent: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
        rejected: 'bg-red-500/10 text-red-500 border-red-500/20'
    };
    return (
        <span className={`px-2 py-0.5 rounded textxs font-medium border uppercase tracking-wider ${styles[status] || styles.draft}`}>
            {status}
        </span>
    );
}

export function OutreachList({ initialDrafts }: { initialDrafts: any[] }) {
    const [drafts, setDrafts] = useState(initialDrafts);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const toggleExpand = (id: string) => setExpandedId(expandedId === id ? null : id);

    const handleSend = async (id: string) => {
        // Optimistic update
        setDrafts(prev => prev.map(d => d.id === id ? { ...d, status: 'sent' } : d));
        // TODO: API call to update status
    };

    if (drafts.length === 0) {
        return (
            <div className="p-8 text-center text-muted-foreground">
                No active outreach campaigns. The Connector agent is sleeping.
            </div>
        );
    }

    return (
        <div className="divide-y divide-border">
            {drafts.map((draft) => (
                <div key={draft.id} className="group">
                    <div
                        onClick={() => toggleExpand(draft.id)}
                        className="p-4 flex items-center justify-between hover:bg-muted/50 cursor-pointer transition-colors"
                    >
                        <div className="flex items-center gap-4">
                            <div className={`p-2 rounded-full ${draft.type === 'linkedin_msg' ? 'bg-blue-600/10 text-blue-600' : 'bg-orange-500/10 text-orange-500'}`}>
                                {draft.type === 'linkedin_msg' ? <Linkedin className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                            </div>
                            <div>
                                <h4 className="font-medium text-foreground">{draft.recipient || 'Unknown Recipient'}</h4>
                                <p className="text-sm text-muted-foreground line-clamp-1">
                                    {draft.job ? `Re: ${draft.job.title} at ${draft.job.company}` : draft.subject}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <StatusBadge status={draft.status} />
                            <span className="text-xs text-muted-foreground hidden md:block">
                                {formatDistanceToNow(new Date(draft.lastEdited), { addSuffix: true })}
                            </span>
                            <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${expandedId === draft.id ? 'rotate-90' : ''}`} />
                        </div>
                    </div>

                    <AnimatePresence>
                        {expandedId === draft.id && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden bg-muted/30"
                            >
                                <div className="p-4 border-t border-border space-y-4">
                                    <div className="bg-background border border-border rounded-lg p-4 font-mono text-sm text-muted-foreground whitespace-pre-wrap">
                                        {draft.content}
                                    </div>

                                    {draft.status === 'draft' && (
                                        <div className="flex justify-end gap-2">
                                            <button className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground border rounded-md transition-colors">
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleSend(draft.id)}
                                                className="px-3 py-1.5 text-sm font-medium bg-emerald-600 text-white rounded-md hover:bg-emerald-500 flex items-center gap-2 transition-colors"
                                            >
                                                <Send className="w-3 h-3" />
                                                Approved & Send
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            ))}
        </div>
    );
}
