'use client';

// Public Resume View Page
// Displays a shared resume at /r/[slug]

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getResumeBySlug, SavedResume } from '@/lib/resumeLibrary';

// Import templates
import TraditionalTemplate from '@/app/resume/templates/TraditionalTemplate';
import ModernTemplate from '@/app/resume/templates/ModernTemplate';
import HybridTemplate from '@/app/resume/templates/HybridTemplate';
import SkillBasedTemplate from '@/app/resume/templates/SkillBasedTemplate';
import ExecutiveTemplate from '@/app/resume/templates/ExecutiveTemplate';

export default function PublicResumePage() {
    const params = useParams();
    const slug = params.slug as string;
    const [resume, setResume] = useState<SavedResume | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => {
        if (slug) {
            const found = getResumeBySlug(slug);
            if (found) {
                setResume(found);
            } else {
                setNotFound(true);
            }
            setLoading(false);
        }
    }, [slug]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-gray-300 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-500">Loading resume...</p>
                </div>
            </div>
        );
    }

    if (notFound || !resume) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
                    <p className="text-gray-500 mb-6">Resume not found or no longer public.</p>
                    <a href="/" className="text-primary hover:underline">Go to Homepage</a>
                </div>
            </div>
        );
    }

    const { data } = resume;

    const renderTemplate = () => {
        const id = data.templateId || 'traditional';
        switch (id) {
            case 'modern': return <ModernTemplate data={data} />;
            case 'hybrid': return <HybridTemplate data={data} />;
            case 'skill-based': return <SkillBasedTemplate data={data} />;
            case 'executive': return <ExecutiveTemplate data={data} />;
            case 'traditional':
            default:
                return <TraditionalTemplate data={data} />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 py-8 print:py-0 print:bg-white">
            {/* Header (hidden on print) */}
            <div className="max-w-4xl mx-auto px-4 mb-6 print:hidden">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-gray-800">{data.profile.name}</h1>
                        <p className="text-sm text-gray-500">{data.profile.title}</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => window.print()}
                            className="px-4 py-2 bg-gray-800 text-white rounded-lg text-sm hover:bg-gray-700 transition-colors"
                        >
                            Print / Save PDF
                        </button>
                    </div>
                </div>
            </div>

            {/* Resume Preview */}
            <div className="max-w-4xl mx-auto px-4 print:max-w-none print:px-0">
                <div className="bg-white shadow-lg print:shadow-none mx-auto" style={{ maxWidth: '210mm' }}>
                    {renderTemplate()}
                </div>
            </div>

            {/* Footer (hidden on print) */}
            <div className="max-w-4xl mx-auto px-4 mt-8 text-center print:hidden">
                <p className="text-sm text-gray-400">
                    Created with <span className="text-primary font-medium">Intervue AI</span> Resume Builder
                </p>
            </div>
        </div>
    );
}
