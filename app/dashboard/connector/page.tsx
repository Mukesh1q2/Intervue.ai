import prisma from '@/lib/prisma';
import Header from '@/components/layout/Header';
import { OutreachList } from './components/OutreachList';
import { Send, Mail, Edit3, MessageSquare } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ConnectorDashboard() {
    // In a real app, filter by session.userId
    const drafts = await prisma.outreach.findMany({
        orderBy: { lastEdited: 'desc' },
        include: { job: true }
    });

    const stats = {
        total: drafts.length,
        drafts: drafts.filter(d => d.status === 'draft').length,
        sent: drafts.filter(d => d.status === 'sent').length,
        replies: 0 // Mock for now
    };

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Header />

            <main className="container mx-auto px-4 pt-24 pb-12">
                {/* Header Section */}
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-500 to-blue-500">
                            Connector Agent
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            AI-drafted outreach campaigns managed by your personal agent.
                        </p>
                    </div>
                    {/* Manual Trigger Button (Concept) */}
                    <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
                        New Campaign
                    </button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <StatsCard
                        title="Total Outreach"
                        value={stats.total}
                        icon={Mail}
                        color="text-blue-500"
                        bg="bg-blue-500/10"
                    />
                    <StatsCard
                        title="Drafts Ready"
                        value={stats.drafts}
                        icon={Edit3}
                        color="text-amber-500"
                        bg="bg-amber-500/10"
                    />
                    <StatsCard
                        title="Messages Sent"
                        value={stats.sent}
                        icon={Send}
                        color="text-emerald-500"
                        bg="bg-emerald-500/10"
                    />
                    <StatsCard
                        title="Replies Received"
                        value={stats.replies}
                        icon={MessageSquare}
                        color="text-purple-500"
                        bg="bg-purple-500/10"
                    />
                </div>

                {/* Outreach List */}
                <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-border">
                        <h2 className="text-lg font-semibold">Active Drafts & Conversations</h2>
                    </div>
                    <OutreachList initialDrafts={drafts} />
                </div>
            </main>
        </div>
    );
}

function StatsCard({ title, value, icon: Icon, color, bg }: any) {
    return (
        <div className="p-6 bg-card border border-border rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <h3 className="text-2xl font-bold mt-1">{value}</h3>
                </div>
                <div className={`p-3 rounded-lg ${bg}`}>
                    <Icon className={`w-5 h-5 ${color}`} />
                </div>
            </div>
        </div>
    );
}
