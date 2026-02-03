'use client';

// Force dynamic rendering since we use useSearchParams
export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  FileText,
  Loader2,
  AlertCircle,
  Eye,
  Edit
} from 'lucide-react';
import Link from 'next/link';
import { useResumeStore } from '@/lib/store';
import ResumeUpload from './components/ResumeUpload';
import ResumeEditor from './components/ResumeEditor';
import LivePreview from './components/LivePreview';
import TemplateSelector from './components/TemplateSelector';
import ArchitectAnalysis from './components/ArchitectAnalysis';
import CoverLetterGenerator from './components/CoverLetterGenerator';
import MyResumes from './components/MyResumes';
import UndoRedoToolbar from './components/UndoRedoToolbar';
import SectionReorder from './components/SectionReorder';
import Header from '@/components/layout/Header';

type ViewState = 'upload' | 'studio';

// Wrapper component to handle Suspense boundary requirement
export default function ResumeStudioPage() {
  return (
    <Suspense fallback={<div className="flex-1 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
      <ResumeStudioContent />
    </Suspense>
  );
}

function ResumeStudioContent() {
  const [viewState, setViewState] = useState<ViewState>('upload');
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const { resumeData, setResumeData, isProcessing, setProcessing, setError } = useResumeStore();

  useEffect(() => {
    const loadResume = async () => {
      if (!id) return;

      setProcessing(true);
      try {
        // 1. Get text from stored resume
        const response = await fetch(`/api/resumes/${id}/parse`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || 'Failed to load resume file');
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

        setResumeData(parseResult.data);
        setViewState('studio');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load resume');
        console.error('Resume load error:', err);
      } finally {
        setProcessing(false);
      }
    };

    if (id) {
      loadResume();
    }
  }, [id, setResumeData, setProcessing, setError]);

  // Mobile View State
  const [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('preview');

  // If uploading or processing or error
  if (viewState === 'upload' && !resumeData) {
    return (
      <div className="min-h-screen bg-background flex flex-col transition-colors duration-300">
        <Header />
        <div className="flex-1 flex items-center justify-center p-6 pt-16">
          {isProcessing ? (
            <div className="text-center space-y-4">
              <div className="relative w-16 h-16 mx-auto">
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full animate-ping"></div>
                <div className="absolute inset-0 border-4 border-t-primary rounded-full animate-spin"></div>
              </div>
              <h2 className="text-xl font-semibold text-foreground">Analyzing Resume...</h2>
              <p className="text-muted-foreground">Extracting skills and experience</p>
            </div>
          ) : useResumeStore.getState().error ? (
            <div className="text-center max-w-md">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/20 flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="text-xl font-bold mb-2 text-foreground">Analysis Failed</h2>
              <p className="text-muted-foreground mb-6">{useResumeStore.getState().error}</p>
              <div className="flex gap-4 justify-center">
                <Link href="/library">
                  <button className="btn-secondary">Back to Library</button>
                </Link>
                <button
                  onClick={() => { setError(null); setViewState('upload'); }}
                  className="btn-primary"
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-2xl">
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-ai bg-clip-text text-transparent">Resume Studio</h1>
                <p className="text-muted-foreground">Upload your resume to unlock AI-powered insights and professional templates.</p>
              </div>
              <ResumeUpload onComplete={() => setViewState('studio')} />

              {/* Demo Mode Button */}
              <div className="mt-6 text-center">
                <p className="text-sm text-muted-foreground mb-3">Want to explore first?</p>
                <button
                  onClick={() => {
                    import('@/lib/sampleResumes').then(({ SAMPLE_RESUME_1 }) => {
                      setResumeData(SAMPLE_RESUME_1);
                      setViewState('studio');
                    });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-glass-heavy hover:bg-glass-light border border-glass-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition-all"
                >
                  <FileText className="w-4 h-4" />
                  Try Demo with Sample Resume
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden transition-colors duration-300">
      {/* Global Header with Custom Controls */}
      <Header
        rightContent={
          <div className="flex items-center gap-2">
            {/* Mobile View Toggle */}
            <div className="flex md:hidden bg-secondary/50 rounded-lg p-1 mr-2">
              <button
                onClick={() => setMobileTab('editor')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${mobileTab === 'editor' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Edit
              </button>
              <button
                onClick={() => setMobileTab('preview')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${mobileTab === 'preview' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                View
              </button>
            </div>

            <Link href="/simulation">
              <button className="btn-primary flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm sm:px-4 sm:py-2">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="hidden sm:inline">Start Interview</span>
                <span className="sm:hidden">Start</span>
              </button>
            </Link>
          </div>
        }
      />

      {/* Main Split Layout */}
      <div className="flex-1 flex overflow-hidden relative pt-16">

        {/* Left Panel: Editor (Scrollable) */}
        {/* Mobile: Full Screen if 'editor' tab. Desktop: 45% width always. */}
        <div className={`
            flex flex-col bg-background-secondary/50 dark:bg-slate-950/50 transition-all duration-300 absolute inset-0 md:relative md:inset-auto
            ${mobileTab === 'editor' ? 'z-20 opacity-100 translate-x-0' : 'z-0 opacity-0 -translate-x-full md:opacity-100 md:translate-x-0'}
            md:w-[45%] md:z-auto
        `}>
          {/* Template Selector Top Bar */}
          <div className="flex-shrink-0 z-40 sticky top-0 bg-background-secondary dark:bg-slate-950">
            <TemplateSelector />
            <UndoRedoToolbar />
          </div>

          {/* Editor Content */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-6 pb-20">
            <div className="max-w-2xl mx-auto space-y-6">
              {/* Architect Agent Analysis */}
              <ArchitectAnalysis />

              {/* Cover Letter Generator */}
              <CoverLetterGenerator />

              {/* My Saved Resumes */}
              <MyResumes />

              {/* Section Reorder */}
              <SectionReorder />

              {/* Editor */}
              <ResumeEditor />

              {/* Mobile Only: Safety spacer for bottom safe area */}
              <div className="h-12 md:hidden" />
            </div>
          </div>
        </div>

        {/* Right Panel: Live Preview */}
        {/* Mobile: Full Screen if 'preview' tab. Desktop: 55% width always. */}
        <div className={`
            relative bg-gray-100/5 dark:bg-gray-900/50 transition-all duration-300 absolute inset-0 md:relative md:inset-auto
            ${mobileTab === 'preview' ? 'z-20 opacity-100 translate-x-0' : 'z-0 opacity-0 translate-x-full md:opacity-100 md:translate-x-0'}
            md:w-[55%] md:z-auto
        `}>
          <LivePreview />
        </div>

        {/* Mobile Floating Action Button (Analyze/Save hint) */}
        {mobileTab === 'editor' && (
          <button
            onClick={() => setMobileTab('preview')}
            className="md:hidden absolute bottom-6 right-6 z-50 h-12 w-12 bg-primary rounded-full shadow-lg flex items-center justify-center text-white hover:bg-primary/90 active:scale-95 transition-all"
          >
            <Eye className="w-5 h-5" />
          </button>
        )}
        {mobileTab === 'preview' && (
          <button
            onClick={() => setMobileTab('editor')}
            className="md:hidden absolute bottom-6 right-6 z-50 h-12 w-12 bg-primary rounded-full shadow-lg flex items-center justify-center text-white hover:bg-primary/90 active:scale-95 transition-all"
          >
            <Edit className="w-5 h-5" />
          </button>
        )}

      </div>
    </div>
  );
}
