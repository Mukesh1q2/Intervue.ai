'use client';

import { useResumeStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Download, ZoomIn, ZoomOut, Printer, FileText, Image, Loader2, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import DesignControls from './DesignControls';
import { exportToPDF, exportToPNG, printResume } from '@/lib/services/pdfExport';
import { smartPaginationReflow, A4_HEIGHT_PX } from '@/lib/utils/pagination';

// Templates
import TraditionalTemplate from '../templates/TraditionalTemplate';
import ModernTemplate from '../templates/ModernTemplate';
import HybridTemplate from '../templates/HybridTemplate';
import SkillBasedTemplate from '../templates/SkillBasedTemplate';
import ExecutiveTemplate from '../templates/ExecutiveTemplate';

const RESUME_PREVIEW_ID = 'resume-preview-content';

export default function LivePreview() {
    const { resumeData } = useResumeStore();
    const containerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(0.7);
    const [isExporting, setIsExporting] = useState(false);
    const [showDownloadMenu, setShowDownloadMenu] = useState(false);

    // Effect to apply smart pagination on change
    useEffect(() => {
        if (contentRef.current && resumeData) {
            // Apply pagination logic to the live DOM
            // We use a small timeout to ensure rendering is complete
            const timer = setTimeout(() => {
                smartPaginationReflow(contentRef.current!);
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [resumeData, scale]);

    // Skeleton Loading State
    if (!resumeData) {
        return (
            <div className="h-full flex flex-col bg-gray-900/50 backdrop-blur-sm border-l border-glass-border">
                <div className="p-4 border-b border-glass-border flex items-center justify-between">
                    <div className="h-8 w-24 bg-glass-light rounded animate-pulse" />
                    <div className="h-8 w-32 bg-glass-light rounded animate-pulse" />
                </div>
                <div className="flex-1 overflow-hidden p-8 flex justify-center items-start">
                    <div className="bg-white/5 w-[210mm] h-[297mm] rounded shadow-2xl p-12 space-y-8 animate-pulse">
                        <div className="flex gap-6">
                            <div className="w-24 h-24 rounded-full bg-white/10" />
                            <div className="flex-1 space-y-4">
                                <div className="h-8 w-1/2 bg-white/10 rounded" />
                                <div className="h-4 w-1/3 bg-white/10 rounded" />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="h-4 w-full bg-white/10 rounded" />
                            <div className="h-4 w-full bg-white/10 rounded" />
                            <div className="h-4 w-3/4 bg-white/10 rounded" />
                        </div>
                        <div className="space-y-4 pt-8">
                            <div className="h-6 w-1/4 bg-white/10 rounded" />
                            <div className="h-32 w-full bg-white/10 rounded" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const generateFilename = () => {
        const name = resumeData.profile.name.replace(/\s+/g, '_');
        const date = new Date().toISOString().split('T')[0];
        return `${name}_Resume_${date}`;
    };

    const handleExportPDF = async () => {
        setIsExporting(true);
        setShowDownloadMenu(false);
        try {
            await exportToPDF(RESUME_PREVIEW_ID, {
                filename: generateFilename(),
                scale: 2,
                format: 'a4',
            });
        } catch (error) {
            console.error('PDF export failed:', error);
            alert('Failed to export PDF. Please try again.');
        } finally {
            setIsExporting(false);
        }
    };

    const handleExportPNG = async () => {
        setIsExporting(true);
        setShowDownloadMenu(false);
        try {
            await exportToPNG(RESUME_PREVIEW_ID, generateFilename());
        } catch (error) {
            console.error('PNG export failed:', error);
            alert('Failed to export PNG. Please try again.');
        } finally {
            setIsExporting(false);
        }
    };

    const handlePrint = () => {
        setShowDownloadMenu(false);
        printResume(RESUME_PREVIEW_ID);
    };

    const handleFitToScreen = () => {
        if (containerRef.current) {
            const { clientHeight, clientWidth } = containerRef.current;
            const targetHeight = clientHeight - 64;
            const scaleH = targetHeight / 1122;
            const targetWidth = clientWidth - 64;
            const scaleW = targetWidth / 794;
            const newScale = Math.min(scaleH, scaleW, 1.2);
            setScale(newScale);
        }
    };

    const renderTemplate = () => {
        const id = resumeData.templateId || 'traditional';
        switch (id) {
            case 'modern': return <ModernTemplate data={resumeData} />;
            case 'hybrid': return <HybridTemplate data={resumeData} />;
            case 'skill-based': return <SkillBasedTemplate data={resumeData} />;
            case 'executive': return <ExecutiveTemplate data={resumeData} />;
            case 'traditional':
            default:
                return <TraditionalTemplate data={resumeData} />;
        }
    };

    return (
        <div className="h-full flex flex-col bg-gray-900/50 backdrop-blur-sm border-l border-glass-border">
            {/* Toolbar */}
            <div className="p-4 border-b border-glass-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-300">Preview</span>
                    <div className="h-4 w-px bg-glass-border mx-2" />
                    <button
                        onClick={() => setScale(Math.max(0.3, scale - 0.1))}
                        className="p-1.5 hover:bg-glass-heavy rounded-lg text-gray-400 hover:text-white transition-colors"
                        title="Zoom Out"
                    >
                        <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="text-xs text-gray-400 w-12 text-center">{Math.round(scale * 100)}%</span>
                    <button
                        onClick={() => setScale(Math.min(1.5, scale + 0.1))}
                        className="p-1.5 hover:bg-glass-heavy rounded-lg text-gray-400 hover:text-white transition-colors"
                        title="Zoom In"
                    >
                        <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                        onClick={handleFitToScreen}
                        className="p-1.5 ml-1 hover:bg-glass-heavy rounded-lg text-gray-400 hover:text-white transition-colors text-xs font-medium px-2"
                        title="Fit to Screen"
                    >
                        Fit
                    </button>

                    <div className="h-4 w-px bg-glass-border mx-2" />
                    <DesignControls />


                    {/* ... rest of toolbar ... */}
                </div>
                {/* ... download button ... */}
                <div className="relative">
                    {/* ... (keep download button logic) ... */}
                    <button
                        onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                        disabled={isExporting}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                            isExporting
                                ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                                : "bg-primary hover:bg-primary/90 text-white"
                        )}
                    >
                        {isExporting ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Exporting...
                            </>
                        ) : (
                            <>
                                <Download className="w-4 h-4" />
                                Download
                                <ChevronDown className="w-3 h-3 ml-1" />
                            </>
                        )}
                    </button>
                    {/* ... dropdown menu ... */}
                    {showDownloadMenu && !isExporting && (
                        <div className="absolute right-0 top-full mt-2 w-48 bg-slate-900 border border-glass-border rounded-xl shadow-xl z-50 overflow-hidden">
                            {/* ... export options ... */}
                            <button onClick={handleExportPDF} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-200 hover:bg-glass-heavy transition-colors">
                                <FileText className="w-4 h-4 text-red-400" />
                                <div className="text-left"><div className="font-medium">Download PDF</div><div className="text-xs text-gray-500">Standard formatting</div></div>
                            </button>
                            <button onClick={() => { setIsExporting(true); setShowDownloadMenu(false); exportToPDF(RESUME_PREVIEW_ID, { filename: generateFilename() + '_ATS', scale: 2, format: 'a4', cleanMode: true }).finally(() => setIsExporting(false)); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-200 hover:bg-glass-heavy transition-colors border-t border-glass-border">
                                <FileText className="w-4 h-4 text-green-400" />
                                <div className="text-left"><div className="font-medium">Download ATS PDF</div><div className="text-xs text-gray-500">Clean, text-only format</div></div>
                            </button>
                            <button onClick={handleExportPNG} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-200 hover:bg-glass-heavy transition-colors border-t border-glass-border">
                                <Image className="w-4 h-4 text-blue-400" />
                                <div className="text-left"><div className="font-medium">Download PNG</div><div className="text-xs text-gray-500">Image format</div></div>
                            </button>
                            <button onClick={handlePrint} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-200 hover:bg-glass-heavy transition-colors border-t border-glass-border">
                                <Printer className="w-4 h-4 text-green-400" />
                                <div className="text-left"><div className="font-medium">Print</div><div className="text-xs text-gray-500">Direct print</div></div>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Click outside to close dropdown */}
            {
                showDownloadMenu && (
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowDownloadMenu(false)}
                    />
                )
            }

            {/* Preview Area - A4 Canvas */}
            <div
                ref={containerRef}
                className="flex-1 overflow-auto p-8 bg-gray-900/80 custom-scrollbar flex justify-center items-start"
            >
                <motion.div
                    id={RESUME_PREVIEW_ID}
                    ref={contentRef}
                    className="shadow-2xl origin-top relative"
                    style={{
                        width: '210mm',
                        minHeight: '297mm',
                        scale: scale,
                        transformOrigin: 'top center',
                        marginBottom: '40px',
                        // Visual Page Breaks logic:
                        backgroundColor: 'white', // content bg
                        backgroundImage: `
                            linear-gradient(#f3f4f6 1px, transparent 1px), 
                            linear-gradient(90deg, #f3f4f6 1px, transparent 1px)
                        `,
                        backgroundSize: '100% 100%',
                        // Actually we want a GAP.
                        // We can simluate page look by using a repeating gradient on a wrapper, but here we are styling the content div.
                        // Let's just use a simple white bg, but add a dashed line overlay for page breaks?
                        // Or better: The smart pagination inserts MARGIN.
                        // So the content has "gaps".
                        // If we make the main div Transparent, and ensure the content fills "Pages" that are white?
                        // No, the content is one flow.

                        // Current Solution: Keep white BG, but draw a gray "Page Break" line every 297mm (approx 1123px)
                        background: 'white',
                    }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    {/* Page Break Indicators Layer */}
                    <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
                        {/* We can render generic lines at 1, 2, 3 pages */}
                        {[1, 2, 3].map(page => (
                            <div
                                key={page}
                                className="w-full border-t-2 border-dashed border-gray-300 flex items-center justify-end px-2 text-xs text-gray-400 font-mono"
                                style={{
                                    position: 'absolute',
                                    top: `${page * 1123}px`,
                                    height: '20px' // visual gap area
                                }}
                            >
                                <span className="bg-white/80 px-1">Page {page + 1} Start</span>
                            </div>
                        ))}
                    </div>

                    {renderTemplate()}
                </motion.div>
            </div>
        </div >
    );
}
