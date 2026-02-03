import prisma from '@/lib/prisma';
import Header from '@/components/layout/Header';
import { CandidateList } from './components/CandidateList';
import { Users, FileText, CheckCircle, XCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function RecruiterDashboard() {
    const candidates = await prisma.candidate.findMany({
        orderBy: { createdAt: 'desc' },
    });

    const stats = {
        total: candidates.length,
        interviewReady: candidates.filter(c => c.status === 'INTERVIEW_READY').length,
        rejected: candidates.filter(c => c.decision === 'REJECT').length,
        pending: candidates.filter(c => c.status === 'NEW' || c.status === 'SCREENED').length
    };

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Header />

            <main className="container mx-auto px-4 pt-24 pb-12">
                {/* Header Section */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">
                        Recruiter Dashboard
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        Real-time candidate pipeline powered by AI & n8n automation.
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <StatsCard
                        title="Total Candidates"
                        value={stats.total}
                        icon={Users}
                        color="text-blue-500"
                        bg="bg-blue-500/10"
                    />
                    <StatsCard
                        title="Interview Ready"
                        value={stats.interviewReady}
                        icon={CheckCircle}
                        color="text-emerald-500"
                        bg="bg-emerald-500/10"
                    />
                    <StatsCard
                        title="Pending Review"
                        value={stats.pending}
                        icon={FileText}
                        color="text-amber-500"
                        bg="bg-amber-500/10"
                    />
                    <StatsCard
                        title="Auto-Rejected"
                        value={stats.rejected}
                        icon={XCircle}
                        color="text-red-500"
                        bg="bg-red-500/10"
                    />
                </div>

                {/* Candidate List */}
                <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-border">
                        <h2 className="text-lg font-semibold">Incoming Applications</h2>
                    </div>
                    <CandidateList initialCandidates={candidates} />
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
