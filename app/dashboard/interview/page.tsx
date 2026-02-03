'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Settings,
  HelpCircle,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  PhoneOff,
  ChevronDown,
  X
} from 'lucide-react';
import Link from 'next/link';
import { useResumeStore } from '@/lib/store';
import { useInterviewStore } from '@/lib/store';
import { useSimulationStore } from '@/lib/store/simulation';
import InterviewRoom from './components/InterviewRoom';
import Waveform from './components/Waveform';
import { cn } from '@/lib/utils';

const phaseConfig: Record<string, { label: string; color: string }> = {
  INIT: { label: 'Initializing', color: 'text-muted-foreground' },
  INTRO: { label: 'Introduction', color: 'text-blue-400' },
  TECH_DEEP_DIVE: { label: 'Technical Deep Dive', color: 'text-purple-400' },
  MCQ_ROUND: { label: 'MCQ Round', color: 'text-yellow-400' },
  BAR_RAISER: { label: 'Bar Raiser', color: 'text-orange-400' },
  EVALUATION: { label: 'Evaluation', color: 'text-green-400' },
  END: { label: 'Complete', color: 'text-emerald-400' },
};


export default function InterviewPage() {
  const router = useRouter();
  const { resumeData } = useResumeStore();
  const {
    isActive,
    currentPhase,
    audioState,
    session,
    startSession,
    endSession,
    setAudioState
  } = useInterviewStore();
  const { progress } = useSimulationStore();

  const [isMuted, setIsMuted] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  // End interview handler
  const handleEndInterview = () => {
    // Phase 39: Ensure report exists for result persistence
    if (!useInterviewStore.getState().report) {
      useInterviewStore.getState().setReport({
        verdict: 'LEAN_NO_HIRE',
        skillHeatmap: [],
        feedback: 'Interview ended early by user. Insufficient data for full assessment.',

      });
      // Also ensure scores exist or set defaults
      if (!useInterviewStore.getState().scores) {
        useInterviewStore.getState().updateScores({
          overall: 50,
          technical: { overall: 50, dsa: 0, system_design: 0, domain_knowledge: 0, problem_solving: 0 },
          communication: { overall: 50, clarity: 0, structure: 0, active_listening: 0, articulation: 0 },
          cultural_fit: { overall: 50, ownership: 0, bias_for_action: 0, customer_obsession: 0, learning_agility: 0 },
          confidence: { overall: 50, consistency: 0, authenticity: 0, self_awareness: 0 }
        });
      }
    }
    endSession();
    router.push('/dashboard/interview/result');
  };


  // Redirect if no resume data
  useEffect(() => {
    if (!resumeData) {
      router.push('/dashboard/resume');
    }
  }, [resumeData, router]);

  // Start session on mount
  useEffect(() => {
    if (resumeData && !isActive) {
      // Phase 30: Inject Screening Results if available
      let screeningResults;
      if (resumeData.intelligence_profile) {
        screeningResults = {
          written_score: progress.writtenTest.score || 0,
          mcq_score: progress.mcqTest.score || 0,
          coding_score: progress.codingTest.score || 0,
          intelligence_profile: resumeData.intelligence_profile
        };
      }
      startSession(resumeData, undefined, screeningResults);
    }
  }, [resumeData, isActive, startSession, progress]);

  // Handle microphone permission and setup
  useEffect(() => {
    const setupAudio = async () => {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices) {
        try {
          await navigator.mediaDevices.getUserMedia({ audio: true });
          setAudioState('idle');
        } catch (error) {
          console.log('Microphone access denied or not available');
          setAudioState('error');
        }
      }
    };

    if (isActive) {
      setupAudio();
    }
  }, [isActive, setAudioState]);

  if (!resumeData) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 border-4 border-primary/20 rounded-full animate-ping"></div>
            <div className="absolute inset-0 border-4 border-t-primary rounded-full animate-spin"></div>
          </div>
          <p className="text-muted-foreground animate-pulse">Loading Interview Room...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-glass-border">
        <div className="max-w-full mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard/resume">
                <button className="p-2 rounded-lg hover:bg-glass-light transition-colors">
                  <ArrowLeft className="w-5 h-5" />
                </button>
              </Link>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ai to-ai-accent flex items-center justify-center animate-pulse-slow">
                  <span className="text-xs font-bold">AI</span>
                </div>
                <span className="font-semibold hidden sm:inline">Interview Room</span>
              </div>
            </div>

            {/* Phase Indicator - Desktop */}
            <div className="hidden md:flex items-center gap-4">
              <PhaseIndicator phase={currentPhase} />
              <Timer />
            </div>

            {/* Mobile Phase & Timer */}
            <div className="flex md:hidden items-center gap-3 mr-auto ml-4">
              <div className="flex items-center gap-1.5 px-2 py-1 bg-glass-light rounded-md border border-glass-border">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span className="text-xs font-medium font-mono"><Timer compact /></span>
              </div>
              <div className="text-xs font-medium text-muted-foreground bg-glass-light px-2 py-1 rounded-md">
                {currentPhase === 'TECH_DEEP_DIVE' ? 'Deep Dive' :
                  currentPhase === 'MCQ_ROUND' ? 'MCQ' :
                    currentPhase === 'BAR_RAISER' ? 'Bar Raiser' :
                      phaseConfig[currentPhase]?.label || currentPhase}
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSoundEnabled(!isSoundEnabled)}
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  isSoundEnabled
                    ? 'hover:bg-glass-light text-muted-foreground hover:text-foreground'
                    : 'bg-red-500/20 text-red-400'
                )}
              >
                {isSoundEnabled ? (
                  <Volume2 className="w-5 h-5" />
                ) : (
                  <VolumeX className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 rounded-lg hover:bg-glass-light transition-colors"
                title="Settings"
              >
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowHelp(true)}
                className="p-2 rounded-lg hover:bg-glass-light transition-colors"
                title="Help"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-16 pb-24">
        <InterviewRoom />
      </main>

      {/* Bottom Controls */}
      <div className="fixed bottom-0 left-0 right-0 z-50 glass border-t border-glass-border">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Left - Waveform */}
            <div className="hidden sm:flex items-center gap-4">
              <Waveform active={audioState === 'listening'} />
              <AudioStatus state={audioState} />
            </div>

            {/* Center - Main Controls */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={cn(
                  'p-4 rounded-full transition-all',
                  isMuted
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'bg-glass-light hover:bg-glass-heavy'
                )}
              >
                {isMuted ? (
                  <MicOff className="w-6 h-6" />
                ) : (
                  <Mic className="w-6 h-6" />
                )}
              </button>

              <button
                onClick={() => setShowEndConfirm(true)}
                className="p-4 rounded-full bg-red-500 hover:bg-red-600 transition-all"
                title="End Interview"
              >
                <PhoneOff className="w-6 h-6" />
              </button>
            </div>

            {/* Right - Transcript */}
            <div className="hidden lg:flex items-center gap-2 text-sm text-muted-foreground">
              <span>Transcript</span>
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setShowSettings(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 max-w-md w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Interview Settings</h2>
                <button onClick={() => setShowSettings(false)} className="p-1 hover:bg-glass-light rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <label className="flex items-center justify-between">
                  <span>AI Voice Responses</span>
                  <input type="checkbox" checked={isSoundEnabled} onChange={() => setIsSoundEnabled(!isSoundEnabled)} className="toggle" />
                </label>
                <label className="flex items-center justify-between">
                  <span>Microphone</span>
                  <input type="checkbox" checked={!isMuted} onChange={() => setIsMuted(!isMuted)} className="toggle" />
                </label>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Help Modal */}
      <AnimatePresence>
        {showHelp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setShowHelp(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 max-w-md w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Interview Help</h2>
                <button onClick={() => setShowHelp(false)} className="p-1 hover:bg-glass-light rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ul className="space-y-3 text-sm text-gray-300">
                <li>• <strong>Speak clearly</strong> at a moderate pace</li>
                <li>• Use the <strong>STAR method</strong> for behavioral questions</li>
                <li>• Ask <strong>clarifying questions</strong> when needed</li>
                <li>• Press the <strong>mic button</strong> or type your answers</li>
                <li>• The <strong>End Call</strong> button will finish your session</li>
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* End Interview Confirmation */}
      <AnimatePresence>
        {showEndConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setShowEndConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 max-w-sm w-full mx-4 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
                <PhoneOff className="w-6 h-6 text-red-400" />
              </div>
              <h2 className="text-lg font-semibold mb-2 text-foreground">End Interview?</h2>
              <p className="text-sm text-muted-foreground mb-6">Your progress will be saved and you can view your results.</p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => setShowEndConfirm(false)} className="btn-secondary px-4 py-2">
                  Continue
                </button>
                <button onClick={handleEndInterview} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg">
                  End Interview
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}



// Phase Indicator Component
function PhaseIndicator({ phase }: { phase: string }) {

  const config = phaseConfig[phase] || { label: phase, color: 'text-muted-foreground' };

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 glass-light rounded-lg">
      <div className={cn('w-2 h-2 rounded-full', config.color.replace('text-', 'bg-'))} />
      <span className={cn('text-sm font-medium', config.color)}>{config.label}</span>
    </div>
  );
}

// Timer Component
function Timer({ compact = false }: { compact?: boolean }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;

  return (
    <div className={cn("font-mono text-muted-foreground", compact ? "text-xs" : "text-sm")}>
      {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
    </div>
  );
}

// Audio Status Component
function AudioStatus({ state }: { state: string }) {
  const statusConfig: Record<string, { label: string; color: string }> = {
    idle: { label: 'Ready', color: 'text-muted-foreground' },
    listening: { label: 'Listening...', color: 'text-green-400' },
    processing: { label: 'Processing...', color: 'text-yellow-400' },
    speaking: { label: 'Speaking...', color: 'text-ai' },
    error: { label: 'Audio Error', color: 'text-red-400' },
  };

  const config = statusConfig[state] || { label: state, color: 'text-muted-foreground' };

  return (
    <span className={cn('text-sm', config.color)}>
      {config.label}
    </span>
  );
}
