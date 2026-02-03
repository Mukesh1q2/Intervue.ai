'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText,
    Plus,
    Trash2,
    Copy,
    ExternalLink,
    MoreVertical,
    Edit2,
    Check,
    X,
    Globe,
    Lock,
    Download,
    Upload
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useResumeStore } from '@/lib/store';
import {
    getSavedResumes,
    deleteResume,
    duplicateResume,
    renameResume,
    togglePublicResume,
    SavedResume,
    saveResume,
    exportResumesToJSON,
    importResumesFromJSON
} from '@/lib/resumeLibrary';
import { cn } from '@/lib/utils';

export default function MyResumes() {
    const router = useRouter();
    const { resumeData, setResumeData } = useResumeStore();
    const [resumes, setResumes] = useState<SavedResume[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [activeMenu, setActiveMenu] = useState<string | null>(null);
    const [copiedLink, setCopiedLink] = useState<string | null>(null);

    // Load saved resumes
    useEffect(() => {
        setResumes(getSavedResumes());
    }, []);

    // Save current resume
    const handleSaveCurrent = () => {
        if (!resumeData) return;
        const saved = saveResume(resumeData);
        setResumes(getSavedResumes());
        alert(`Saved as "${saved.name}"`);
    };

    // Load a resume
    const handleLoad = (resume: SavedResume) => {
        setResumeData(resume.data);
        router.push('/dashboard/resume');
    };

    // Delete a resume
    const handleDelete = (id: string) => {
        if (confirm('Delete this resume?')) {
            deleteResume(id);
            setResumes(getSavedResumes());
        }
        setActiveMenu(null);
    };

    // Duplicate a resume
    const handleDuplicate = (id: string) => {
        duplicateResume(id);
        setResumes(getSavedResumes());
        setActiveMenu(null);
    };

    // Start renaming
    const startRename = (resume: SavedResume) => {
        setEditingId(resume.id);
        setEditName(resume.name);
        setActiveMenu(null);
    };

    // Save rename
    const saveRename = (id: string) => {
        if (editName.trim()) {
            renameResume(id, editName.trim());
            setResumes(getSavedResumes());
        }
        setEditingId(null);
    };

    // Toggle public
    const handleTogglePublic = (id: string) => {
        togglePublicResume(id);
        setResumes(getSavedResumes());
        setActiveMenu(null);
    };

    // Copy public link
    const copyPublicLink = (resume: SavedResume) => {
        if (!resume.publicSlug) return;
        const url = `${window.location.origin}/r/${resume.publicSlug}`;
        navigator.clipboard.writeText(url);
        setCopiedLink(resume.id);
        setTimeout(() => setCopiedLink(null), 2000);
    };

    // Export all resumes
    const handleExport = () => {
        const json = exportResumesToJSON();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'intervue_resumes_backup.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    // Import resumes - supports JSON backup or PDF/DOCX resume files
    const handleImport = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,.pdf,.docx,.doc,.txt';
        input.onchange = async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (!file) return;

            const fileType = file.name.split('.').pop()?.toLowerCase();

            if (fileType === 'json') {
                // JSON backup import
                const reader = new FileReader();
                reader.onload = (event) => {
                    const json = event.target?.result as string;
                    const count = importResumesFromJSON(json);
                    setResumes(getSavedResumes());
                    alert(`Imported ${count} resumes`);
                };
                reader.readAsText(file);
            } else {
                // PDF/DOCX resume file - parse and add
                try {
                    const formData = new FormData();
                    formData.append('file', file);

                    // Upload and extract text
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
                        // Save the parsed resume
                        const saved = saveResume(parseResult.data, file.name.replace(/\.[^/.]+$/, ''));
                        setResumes(getSavedResumes());
                        setResumeData(parseResult.data);
                        alert(`Resume "${saved.name}" imported and loaded!`);
                    } else {
                        throw new Error(parseResult.error || 'Failed to parse resume');
                    }
                } catch (err) {
                    console.error('Import error:', err);
                    alert('Failed to import resume: ' + (err instanceof Error ? err.message : 'Unknown error'));
                }
            }
        };
        input.click();
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    return (
        <div className="glass-card overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-glass-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    <span className="font-semibold text-gray-200">My Resumes</span>
                    <span className="text-xs text-gray-500">({resumes.length})</span>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleImport}
                        className="p-2 hover:bg-glass-light rounded-lg text-gray-400 hover:text-white transition-colors"
                        title="Import"
                    >
                        <Upload className="w-4 h-4" />
                    </button>
                    <button
                        onClick={handleExport}
                        className="p-2 hover:bg-glass-light rounded-lg text-gray-400 hover:text-white transition-colors"
                        title="Export All"
                    >
                        <Download className="w-4 h-4" />
                    </button>
                    {resumeData && (
                        <button
                            onClick={handleSaveCurrent}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg text-sm transition-colors"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Save Current
                        </button>
                    )}
                </div>
            </div>

            {/* Resume List */}
            <div className="p-4 max-h-80 overflow-y-auto custom-scrollbar">
                {resumes.length === 0 ? (
                    <div className="text-center py-8">
                        <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                        <p className="text-sm text-gray-400">No saved resumes yet</p>
                        <p className="text-xs text-gray-500 mt-1">Edit a resume and click "Save Current"</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {resumes.map((resume) => (
                            <motion.div
                                key={resume.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="group flex items-center gap-3 p-3 bg-glass-heavy hover:bg-glass-light rounded-lg transition-colors"
                            >
                                {/* Template Color Indicator */}
                                <div className={cn(
                                    "w-10 h-12 rounded flex-shrink-0 flex items-center justify-center",
                                    resume.data.templateId === 'modern' ? 'bg-blue-600' :
                                        resume.data.templateId === 'hybrid' ? 'bg-teal-600' :
                                            resume.data.templateId === 'skill-based' ? 'bg-indigo-600' :
                                                resume.data.templateId === 'executive' ? 'bg-gray-800' :
                                                    'bg-slate-700'
                                )}>
                                    <FileText className="w-5 h-5 text-white/80" />
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    {editingId === resume.id ? (
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                value={editName}
                                                onChange={(e) => setEditName(e.target.value)}
                                                className="flex-1 px-2 py-1 bg-glass-heavy border border-primary/50 rounded text-sm text-white focus:outline-none"
                                                autoFocus
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') saveRename(resume.id);
                                                    if (e.key === 'Escape') setEditingId(null);
                                                }}
                                            />
                                            <button onClick={() => saveRename(resume.id)} className="p-1 text-green-400">
                                                <Check className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => setEditingId(null)} className="p-1 text-red-400">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium text-gray-200 truncate">
                                                    {resume.name}
                                                </span>
                                                {resume.isPublic ? (
                                                    <Globe className="w-3.5 h-3.5 text-green-400" />
                                                ) : (
                                                    <Lock className="w-3.5 h-3.5 text-gray-500" />
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                Updated {formatDate(resume.updatedAt)}
                                            </p>
                                        </>
                                    )}
                                </div>

                                {/* Actions */}
                                {editingId !== resume.id && (
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleLoad(resume)}
                                            className="px-3 py-1.5 bg-primary/20 hover:bg-primary/30 text-primary rounded text-xs font-medium transition-colors"
                                        >
                                            Open
                                        </button>

                                        {resume.isPublic && (
                                            <button
                                                onClick={() => copyPublicLink(resume)}
                                                className="p-1.5 hover:bg-glass-heavy rounded text-gray-400 hover:text-white transition-colors"
                                                title="Copy Link"
                                            >
                                                {copiedLink === resume.id ? (
                                                    <Check className="w-4 h-4 text-green-400" />
                                                ) : (
                                                    <ExternalLink className="w-4 h-4" />
                                                )}
                                            </button>
                                        )}

                                        {/* More Menu */}
                                        <div className="relative">
                                            <button
                                                onClick={() => setActiveMenu(activeMenu === resume.id ? null : resume.id)}
                                                className="p-1.5 hover:bg-glass-heavy rounded text-gray-400 hover:text-white transition-colors"
                                            >
                                                <MoreVertical className="w-4 h-4" />
                                            </button>

                                            <AnimatePresence>
                                                {activeMenu === resume.id && (
                                                    <motion.div
                                                        initial={{ opacity: 0, scale: 0.95 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.95 }}
                                                        className="absolute right-0 top-full mt-1 w-40 bg-slate-900 border border-glass-border rounded-lg shadow-xl z-50 overflow-hidden"
                                                    >
                                                        <button
                                                            onClick={() => startRename(resume)}
                                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-glass-light transition-colors"
                                                        >
                                                            <Edit2 className="w-4 h-4" />
                                                            Rename
                                                        </button>
                                                        <button
                                                            onClick={() => handleDuplicate(resume.id)}
                                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-glass-light transition-colors"
                                                        >
                                                            <Copy className="w-4 h-4" />
                                                            Duplicate
                                                        </button>
                                                        <button
                                                            onClick={() => handleTogglePublic(resume.id)}
                                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-glass-light transition-colors"
                                                        >
                                                            {resume.isPublic ? (
                                                                <>
                                                                    <Lock className="w-4 h-4" />
                                                                    Make Private
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Globe className="w-4 h-4" />
                                                                    Make Public
                                                                </>
                                                            )}
                                                        </button>
                                                        <div className="border-t border-glass-border" />
                                                        <button
                                                            onClick={() => handleDelete(resume.id)}
                                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                            Delete
                                                        </button>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* Click outside to close menu */}
            {activeMenu && (
                <div className="fixed inset-0 z-40" onClick={() => setActiveMenu(null)} />
            )}
        </div>
    );
}
