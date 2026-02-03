'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  User,
  Clock,
  Target,
  Brain,
  Zap,
  Award,
  ChevronRight,
  Sparkles,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  RotateCcw,
  Keyboard,
  X
} from 'lucide-react';
import { useInterviewStore } from '@/lib/store';
import { useResumeStore } from '@/lib/store';
import { cn, getPhaseGradient, getScoreColor } from '@/lib/utils';
import { InterviewPhase, TranscriptEntry, InterviewQuestion, PHASE_ORCHESTRATOR_CONFIGS } from '@/lib/types';
import { QUESTION_BANK } from '@/lib/data/question-bank';
import Avatar from './Avatar';
import QuestionDisplay from './QuestionDisplay';
import MCQEngine from './MCQEngine';
import ScoringPanel from './ScoringPanel';
import InterviewReport from './InterviewReport';
import { useRouter } from 'next/navigation';
import { useSmartSTT } from '@/app/dashboard/interview/hooks/useSmartSTT';
import { useSmartTTS } from '@/app/dashboard/interview/hooks/useSmartTTS';
import { useMediaPermissions } from '@/app/dashboard/interview/hooks/useMediaPermissions';

// Phase configuration
const PHASE_CONFIG: Record<InterviewPhase, {
  label: string;
  description: string;
  icon: React.ReactNode;
  duration: string;
}> = {
  INIT: {
    label: 'Initialization',
    description: 'Preparing interview session...',
    icon: <Brain className="w-5 h-5" />,
    duration: '0:30'
  },
  INTRO: {
    label: 'Introduction',
    description: 'Setting the tone and expectations',
    icon: <Bot className="w-5 h-5" />,
    duration: '1:00'
  },
  TECH_DEEP_DIVE: {
    label: 'Technical Deep Dive',
    description: 'Validating your technical skills',
    icon: <Target className="w-5 h-5" />,
    duration: '5:00'
  },
  MCQ_ROUND: {
    label: 'MCQ Round',
    description: 'Rapid-fire knowledge check',
    icon: <Zap className="w-5 h-5" />,
    duration: '2:00'
  },
  BAR_RAISER: {
    label: 'Bar Raiser',
    description: 'Final evaluation round',
    icon: <Award className="w-5 h-5" />,
    duration: '3:00'
  },
  EVALUATION: {
    label: 'Evaluation',
    description: 'Analyzing your performance',
    icon: <Sparkles className="w-5 h-5" />,
    duration: '0:30'
  },
  END: {
    label: 'Complete',
    description: 'Interview finished',
    icon: <Award className="w-5 h-5" />,
    duration: '-'
  },
};

export default function InterviewRoom() {
  const {
    currentPhase,
    transcript,
    isActive,
    showMCQ,
    report,
    setPhase,
    addTranscriptEntry,
    setCurrentQuestion,
    advancePhase,
    setAudioState,
    restartSession,
    audioState,
    currentQuestion,
    audioLevel,
    isPracticeMode,
    selectedRole
  } = useInterviewStore();

  const router = useRouter();

  const { resumeData } = useResumeStore();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isGeneratingQuestion, setIsGeneratingQuestion] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [micEnabled, setMicEnabled] = useState(true);
  const [speakerEnabled, setSpeakerEnabled] = useState(true);
  const [showMobileInput, setShowMobileInput] = useState(false);

  // Voice Config (A = Male Authority, B = Female Authority)
  const [voiceType, setVoiceType] = useState<'A' | 'B'>('A');

  /* 
   * Voice Configuration
   * Now supporting both Browser TTS and Kokoro-82M (Future)
   */
  const VOICE_CONFIG = {
    A: { // Male
      voiceId: 'en-US-Journey-D', // Browser Fallback
      rate: 1.0,
      pitch: 0.0,
      kokoroId: 'am_michael' // Kokoro Voice
    },
    B: { // Female
      voiceId: 'en-US-Journey-F', // Browser Fallback
      rate: 1.0,
      pitch: 0.0,
      kokoroId: 'af_bella' // Kokoro Voice
    }
  };

  // New Smart TTS Hook
  const {
    isSpeaking: synthesisIsSpeaking,
    speak: speakText,
    stop: stopSynthesis
  } = useSmartTTS({
    onEnd: () => {
      setAudioState('idle');
    }
  });

  // Fallback question generator
  const getFallbackQuestion = (): string => {
    const fallbackQuestions: Record<InterviewPhase, string[]> = {
      INIT: ["Welcome! Let's begin. Tell me about yourself and what you're looking for in your next role."],
      INTRO: ["Walk me through your background and what led you to software engineering."],
      TECH_DEEP_DIVE: ["Describe a challenging technical problem you solved recently and how you approached it."],
      MCQ_ROUND: ["Let's test your knowledge. What is the time complexity of binary search?"],
      BAR_RAISER: ["Tell me about a time you had to make a difficult decision with incomplete information."],
      EVALUATION: ["Thank you for your time. We'll be in touch with next steps."],
      END: ["Interview complete."]
    };

    const questions = fallbackQuestions[currentPhase] || ['Tell me about yourself.'];
    return questions[0];
  };

  // Fetch question using new orchestration system
  const fetchQuestion = useCallback(async () => {
    const storeState = useInterviewStore.getState();
    const { isPracticeMode, selectedRole } = storeState;
    const { resumeData } = useResumeStore.getState();

    // Modify guard clause to allow practice mode
    if (!resumeData && !isPracticeMode) return;

    // PRACTICE MODE LOGIC
    if (isPracticeMode && selectedRole && QUESTION_BANK[selectedRole]) {
      setIsGeneratingQuestion(true);
      setAudioState('speaking');

      try {
        const roleData = QUESTION_BANK[selectedRole];
        const questions = roleData.interview;

        // Simple sequential or random selection for now
        // We can use the number of questions asked to pick the next one
        const askedCount = storeState.questions.length;
        const questionContent = questions[askedCount % questions.length] || questions[0];

        // Mock processing delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        const newQuestion: InterviewQuestion = {
          id: crypto.randomUUID(),
          phase: currentPhase,
          type: 'technical',
          content: questionContent,
          difficulty: 'medium',
          timestamp: new Date().toISOString()
        };

        storeState.addQuestion(newQuestion);
        storeState.incrementQuestionsInPhase();

        addTranscriptEntry({
          sender: 'ai',
          content: newQuestion.content,
          phase: currentPhase
        });

        if (useInterviewStore.getState().audioState !== 'speaking' && speakerEnabled) {
          // stopSpeechRecognition(); // Not available yet, but audioState check makes it safe? 
          // Actually, we can't call stopSpeechRecognition here because it's defined in useSmartSTT later.
          // This is a circular dependency limitation.
          // However, the `useSmartSTT` hook should ideally watch `audioState` and stop listening if 'speaking'.
          // Let's rely on that or the `speakText` side effects.
          speakText(newQuestion.content);
        }
      } catch (err) {
        console.error("Practice Mode Question Error:", err);
      } finally {
        setIsGeneratingQuestion(false);
      }
      return;
    }

    // ORIGINAL AI GENERATION LOGIC
    if (!resumeData) return;

    setIsGeneratingQuestion(true);
    setAudioState('speaking');

    try {
      // Use new generatePhaseQuestion API endpoint  
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData,
          interviewPhase: currentPhase,
          previousQuestions: storeState.questions,
          previousAnswers: storeState.answers,
          screeningResults: storeState.session?.screening_results, // Phase 30 Integration
          action: 'phase_question'  // New action type
        })
      });

      const result = await response.json();

      if (result.success && result.data) {
        // Create InterviewQuestion object
        const newQuestion: InterviewQuestion = {
          id: crypto.randomUUID(),
          phase: currentPhase,
          type: result.data.type || 'technical',
          content: result.data.content,
          difficulty: result.data.difficulty || 'medium',
          timestamp: new Date().toISOString()
        };

        // Store the question
        storeState.addQuestion(newQuestion);
        storeState.incrementQuestionsInPhase();

        // Add to transcript
        addTranscriptEntry({
          sender: 'ai',
          content: newQuestion.content,
          phase: currentPhase,
        });

        // Trigger TTS if enabled and not initiating
        if (speakerEnabled && !isTransitioning) {
          const config = VOICE_CONFIG[voiceType];
          speakText(newQuestion.content, {
            voiceId: config.voiceId,
            rate: config.rate,
            pitch: config.pitch
          });
        }
      } else {
        throw new Error(result.error || 'Failed to generate question');
      }
    } catch (error) {
      console.error('Error fetching question:', error);
      // Fallback
      const fallbackQuestion = getFallbackQuestion();
      const fallbackQ: InterviewQuestion = {
        id: crypto.randomUUID(),
        phase: currentPhase,
        type: 'intro',
        content: fallbackQuestion,
        difficulty: 'medium',
        timestamp: new Date().toISOString()
      };
      useInterviewStore.getState().addQuestion(fallbackQ);
      addTranscriptEntry({
        sender: 'ai',
        content: fallbackQuestion,
        phase: currentPhase,
      });
      if (speakerEnabled) speakText(fallbackQuestion);
    } finally {
      setIsGeneratingQuestion(false);
    }
  }, [resumeData, currentPhase, addTranscriptEntry, speakText, speakerEnabled, setAudioState]);

  // Advance to next phase helper (hoisted for submitAnswerCore)
  const advanceToNextPhase = useCallback(() => {
    setIsTransitioning(true);
    const storeState = useInterviewStore.getState();
    const storePhase = storeState.currentPhase;
    const phases: InterviewPhase[] = ['INTRO', 'TECH_DEEP_DIVE', 'MCQ_ROUND', 'BAR_RAISER', 'EVALUATION', 'END'];
    const currentIndex = phases.indexOf(storePhase);
    const nextPhase = currentIndex < phases.length - 1 ? phases[currentIndex + 1] : 'END';

    if (nextPhase === 'MCQ_ROUND') {
      setTimeout(() => {
        setIsTransitioning(false);
        storeState.setPhase(nextPhase);
        storeState.toggleMCQ(true);
      }, 1500);
    } else if (nextPhase === 'EVALUATION') {
      storeState.setPhase(nextPhase);
      setTimeout(() => {
        generateReport();
      }, 2000);
    } else if (nextPhase === 'END') {
      storeState.setPhase(nextPhase);
      setIsTransitioning(false);
    } else {
      storeState.setPhase(nextPhase);
      setTimeout(() => {
        setIsTransitioning(false);
      }, 1000);
    }
  }, []); // Dependencies

  // Generate Report Helper
  const generateReport = useCallback(async () => {
    try {
      const resumeData = useResumeStore.getState().resumeData;
      const transcript = useInterviewStore.getState().transcript;
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData,
          interviewPhase: 'EVALUATION',
          candidateLastAnswer: '',
          confidenceSignals: resumeData?.confidence_map || {},
          conversationHistory: transcript,
          action: 'report'
        })
      });

      const result = await response.json();
      if (result.success && result.data) {
        useInterviewStore.getState().setReport({
          verdict: result.data.verdict,
          skillHeatmap: result.data.skillHeatmap,
          feedback: result.data.strengths?.join('. ') || ''
        });
        router.push('/interview/result');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      // Fallback
      if (useInterviewStore.getState().isPracticeMode) {
        useInterviewStore.getState().setReport({
          verdict: 'HIRE',
          skillHeatmap: [
            { skill: 'Technical', level: 'strong', score: 85, evidence: [] },
            { skill: 'Communication', level: 'strong', score: 90, evidence: [] },
          ],
          feedback: 'Great practice session!'
        });
        router.push('/interview/result');
      }
    }
  }, [router]);

  // Core Submission Logic
  const submitAnswerCore = useCallback(async (answer: string) => {
    if (!answer.trim() || isProcessing) return;

    setTextInput('');
    setIsProcessing(true);

    try {
      // 1. Add User Answer
      addTranscriptEntry({
        sender: 'user',
        content: answer,
        phase: currentPhase,
      });

      const storeState = useInterviewStore.getState();
      const currentQ = storeState.currentQuestion;

      // 2. CLASSIFY
      const classifyResponse = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'classify',
          currentQuestion: currentQ?.content || 'Introduction',
          candidateLastAnswer: answer,
          resumeData: isPracticeMode ? { /* minimal mock */ } as any : resumeData,
          interviewPhase: currentPhase,
          confidenceSignals: {},
          conversationHistory: []
        })
      });

      const classifyResult = await classifyResponse.json();
      const classification = classifyResult.data;

      // 3. DEVIATION
      if (classification && classification.intent !== 'ANSWER') {
        const deviationResponse = await fetch('/api/gemini', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'deviation',
            currentQuestion: currentQ?.content || '',
            classificationData: classification,
            resumeData: isPracticeMode ? { /* minimal mock */ } as any : resumeData,
            interviewPhase: currentPhase,
            candidateLastAnswer: answer,
            confidenceSignals: {},
            conversationHistory: []
          })
        });

        const deviationResult = await deviationResponse.json();
        const reply = deviationResult.data?.response || "I see. Let's continue.";

        if (speakerEnabled) speakText(reply);
        addTranscriptEntry({ sender: 'ai', content: reply, phase: currentPhase });
        setIsProcessing(false);
        return;
      }

      // 4. EVALUATE
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData: isPracticeMode ? { /* minimal mock */ } as any : resumeData,
          interviewPhase: currentPhase,
          candidateLastAnswer: answer,
          confidenceSignals: resumeData?.confidence_map || {},
          conversationHistory: [...transcript, {
            sender: 'user',
            content: answer,
            phase: currentPhase,
            id: '',
            timestamp: new Date().toISOString()
          }],
          screeningResults: storeState.session?.screening_results,
          action: 'evaluate'
        })
      });

      const result = await response.json();
      if (result.success && result.data) {
        const evalData = result.data;
        const phaseConfig = PHASE_ORCHESTRATOR_CONFIGS[currentPhase];

        storeState.addAnswer({
          id: crypto.randomUUID(),
          question_id: currentQ?.id || 'unknown',
          question_type: 'open_ended',
          content: answer,
          duration: 0,
          timestamp: new Date().toISOString(),
          phase: currentPhase,
          evaluation: {
            score: evalData.score,
            feedback: evalData.feedback,
            keywords_found: evalData.keywordsFound || [],
            keywords_missing: evalData.keywordsMissing || [],
            depth_score: evalData.depthScore,
            clarity_score: evalData.clarityScore,
            technical_accuracy: evalData.technicalAccuracy,
            confidence_score: evalData.confidenceScore || 0,
            cultural_fit_score: evalData.culturalFitScore || 0,
            flags: evalData.flags || [],
            should_follow_up: evalData.shouldFollowUp || false,
            follow_up_reason: evalData.followUpReason
          }
        });

        storeState.updateScores({
          overall: evalData.score,
          technical: { overall: evalData.technicalAccuracy } as any,
          communication: { overall: evalData.clarityScore, clarity: evalData.clarityScore },
          cultural_fit: { overall: evalData.culturalFitScore || 0 } as any,
          confidence: { overall: evalData.confidenceScore || 0 } as any
        });

        const questionsInPhase = storeState.questionsInCurrentPhase;
        const followUps = storeState.followUpsForCurrentQuestion;

        setTimeout(async () => {
          if (evalData.shouldFollowUp && followUps < phaseConfig.maxFollowUpsPerQuestion && questionsInPhase < phaseConfig.maxQuestions) {
            storeState.incrementFollowUps();
            const followUpResponse = await fetch('/api/gemini', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                resumeData,
                candidateLastAnswer: answer,
                interviewPhase: currentPhase,
                action: 'followup',
                confidenceSignals: {},
                conversationHistory: []
              })
            });
            const followUpResult = await followUpResponse.json();
            if (followUpResult.success && followUpResult.data?.followUp) {
              const followUpQ: InterviewQuestion = {
                id: crypto.randomUUID(),
                phase: currentPhase,
                type: 'follow_up',
                content: followUpResult.data.followUp,
                difficulty: 'medium',
                parentQuestionId: currentQ?.id,
                timestamp: new Date().toISOString()
              };
              storeState.addQuestion(followUpQ);
              addTranscriptEntry({ sender: 'ai', content: followUpQ.content, phase: currentPhase });
              if (speakerEnabled) speakText(followUpQ.content);
            }
          } else if (questionsInPhase >= phaseConfig.minQuestions) {
            advanceToNextPhase();
          } else {
            fetchQuestion();
          }
          setIsProcessing(false);
        }, 1500);
      } else {
        setIsProcessing(false);
      }
    } catch (error) {
      console.error('Error handling answer:', error);
      setIsProcessing(false);
      setTimeout(() => fetchQuestion(), 1000);
    }
  }, [isProcessing, currentPhase, addTranscriptEntry, transcript, resumeData, fetchQuestion, speakerEnabled, speakText, isPracticeMode, selectedRole, advanceToNextPhase, generateReport]);

  // Handle Answer Submission from AI (Hook)
  const handleAnswerSubmit = useCallback(async (answerText: string) => {
    await submitAnswerCore(answerText);
  }, [submitAnswerCore]);

  // Smart STT Hook (Qwen3-ASR Architecture)
  const {
    isListening: speechIsListening,
    transcript: speechTranscript,
    partialTranscript,
    feedback: smartFeedback,
    startListening: startSpeechRecognition,
    stopListening: stopSpeechRecognition,
    reset: resetSTT,
    error: speechError
  } = useSmartSTT(currentQuestion?.id || null, handleAnswerSubmit);

  // Sync text input with speech
  useEffect(() => {
    // Optional: could sync partial transcripts here
  }, [partialTranscript]);

  // Handle Manual Submission
  const handleSubmitAnswer = useCallback(() => {
    if (textInput.trim()) {
      stopSpeechRecognition();
      submitAnswerCore(textInput.trim());
    }
  }, [textInput, submitAnswerCore, stopSpeechRecognition]);

  const textInputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const phaseConfig = PHASE_CONFIG[currentPhase];
  const lastFetchedPhaseRef = useRef<InterviewPhase | null>(null);

  // Initialize interview when phase changes
  useEffect(() => {
    if (currentPhase !== 'INIT' && currentPhase !== 'END' && !showMCQ && isActive) {
      if (lastFetchedPhaseRef.current !== currentPhase) {
        lastFetchedPhaseRef.current = currentPhase;
        fetchQuestion();
      }
    }
  }, [currentPhase, showMCQ, isActive, fetchQuestion]);

  // Handle mic toggle
  const handleMicToggle = useCallback(async () => {
    if (isListening) {
      stopSpeechRecognition();
      setIsListening(false);
    } else {
      try {
        await startSpeechRecognition();
        setIsListening(true);
      } catch (error) {
        console.error('Failed to start speech recognition:', error);
      }
    }
    setMicEnabled(!isListening);
  }, [isListening, startSpeechRecognition, stopSpeechRecognition]);

  // Handle speaker toggle
  const handleSpeakerToggle = useCallback(() => {
    setSpeakerEnabled(!speakerEnabled);
    if (synthesisIsSpeaking) {
      stopSynthesis();
    }
  }, [speakerEnabled, synthesisIsSpeaking, stopSynthesis]);

  // Handle Voice Change
  const handleVoiceChange = useCallback((type: 'A' | 'B') => {
    if (voiceType === type) return;

    stopSynthesis();
    setVoiceType(type);

    const currentQ = useInterviewStore.getState().currentQuestion;
    if (currentQ && speakerEnabled) {
      const newConfig = type === 'A' ? VOICE_CONFIG.A : VOICE_CONFIG.B;
      speakText(currentQ.content, {
        voiceId: newConfig.voiceId,
        rate: newConfig.rate,
        pitch: newConfig.pitch
      });
    }
  }, [voiceType, stopSynthesis, speakerEnabled, speakText]);

  // Replay question effect - simplified
  // (We use handleVoiceChange mainly)

  // Handle Restart
  const handleRestart = useCallback(() => {
    if (confirm('Restart interview? This will clear all progress.')) {
      stopSpeechRecognition();
      stopSynthesis();
      restartSession();
    }
  }, [stopSpeechRecognition, stopSynthesis, restartSession]);

  // Auto-scroll transcript
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript]);

  // Handle enter key
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmitAnswer();
    }
  };

  if (showMCQ) {
    return <MCQEngine onComplete={advanceToNextPhase} />;
  }

  if (report || currentPhase === 'END') {
    return <InterviewReport />;
  }

  return (
    <div className="h-full relative">

      {/* Mobile Input Overlay */}
      <AnimatePresence>
        {showMobileInput && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-0 left-0 right-0 z-[60] bg-slate-900 border-t border-glass-border p-3 pb-6 md:hidden shadow-2xl"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-muted-foreground">Type your answer</span>
              <button onClick={() => setShowMobileInput(false)} className="p-1 hover:bg-white/10 rounded-full"><X className="w-4 h-4" /></button>
            </div>
            <div className="relative">
              <textarea
                autoFocus
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmitAnswer();
                    setShowMobileInput(false);
                  }
                }}
                placeholder="Type your answer..."
                className="w-full bg-glass-light border border-glass-border rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-primary/50 transition-colors resize-none"
                rows={3}
              />
              <button
                onClick={() => { handleSubmitAnswer(); setShowMobileInput(false); }}
                disabled={!textInput.trim() || isGeneratingQuestion || isTransitioning}
                className={cn(
                  'absolute right-2 bottom-2 px-3 py-1.5 rounded-lg transition-all',
                  textInput.trim() ? 'bg-primary text-white' : 'bg-glass-heavy text-gray-400'
                )}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase Progress */}
      <div className="max-w-4xl mx-auto px-4 py-4 md:py-6 flex items-center gap-4">
        <div className="flex-1 overflow-hidden">
          <div className="flex justify-between items-center mb-2 px-1">
            {/* Hidden on mobile to save space, header has label */}
            <span className="hidden md:inline text-xs font-mono text-green-500 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">v3.0 PRO LIVE</span>
          </div>
          <PhaseProgress currentPhase={currentPhase} />
        </div>
        <button
          onClick={handleRestart}
          className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors text-xs md:text-sm font-medium border border-red-500/20 shrink-0"
          title="Restart Interview"
        >
          <RotateCcw className="w-3.5 h-3.5 md:w-4 md:h-4" />
          <span className="hidden sm:inline">Restart</span>
        </button>
      </div>

      {/* ... inside Avatar Controls ... */}
      <button
        onClick={handleSpeakerToggle}
        className={cn(
          'p-3 rounded-full transition-all duration-300',
          speakerEnabled
            ? 'bg-glass-light hover:bg-glass-heavy text-muted-foreground'
            : 'bg-red-500/20 text-red-400'
        )}
        title={speakerEnabled ? 'Speaker On' : 'Speaker Off'}
      >
        {speakerEnabled ? (
          <Volume2 className="w-5 h-5" />
        ) : (
          <VolumeX className="w-5 h-5" />
        )}
      </button>

      {/* Mobile Keyboard Toggle */}
      <button
        onClick={() => setShowMobileInput(!showMobileInput)}
        className={cn(
          'md:hidden p-3 rounded-full transition-all duration-300',
          showMobileInput
            ? 'bg-primary text-white'
            : 'bg-glass-light hover:bg-glass-heavy text-muted-foreground'
        )}
        title="Type Answer"
      >
        <Keyboard className="w-5 h-5" />
      </button>
      {/* ... */}



      {/* Voice Selector (A/B) and End Interview Button */}
      {currentPhase !== 'EVALUATION' && (
        <div className="flex items-center gap-2">
          <div className="flex bg-glass-light rounded-full p-1 border border-glass-border">
            <button
              onClick={() => handleVoiceChange('A')}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-medium transition-all",
                voiceType === 'A' ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground"
              )}
            >
              Voice A
            </button>
            <button
              onClick={() => handleVoiceChange('B')}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-medium transition-all",
                voiceType === 'B' ? "bg-primary text-white" : "text-gray-400 hover:text-gray-200"
              )}
            >
              Voice B
            </button>
          </div>
          <button
            onClick={() => router.push('/interview/result')}
            className={cn(
              "px-3 py-1 rounded-full text-xs font-medium transition-all",
              "bg-red-500/20 text-red-400 hover:bg-red-500/30"
            )}
          >
            End Interview
          </button>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6 h-[calc(100%-80px)] p-4">
        {/* Left Column Content Wrapper */}
        <div className="lg:col-span-2 space-y-4">
          {/* Avatar & Visualization */}
          <div className="glass-card p-4 md:p-8 flex items-center justify-center min-h-[300px] relative overflow-hidden">
            <Avatar
              isListening={isListening}
              isSpeaking={audioState === 'speaking' || isGeneratingQuestion}
              audioLevel={audioState === 'speaking' ? 0 : audioLevel} // Only show mic level when NOT AI speaking
            />

            {/* Question Display Overlay */}
            <QuestionDisplay
              question={currentQuestion?.content}
            />

            {/* Smart STT Feedback Overlay */}
            <AnimatePresence>
              {smartFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
                >
                  <div className="bg-black/60 backdrop-blur-md border border-white/10 text-white px-4 py-2 rounded-full flex items-center gap-2 shadow-xl">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-500"></span>
                    </span>
                    <span className="text-sm font-medium">{smartFeedback}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <ScoringPanel />
        </div>

        {/* Right Column - Transcript & Input */}
        <div className="lg:col-span-1 space-y-4">
          {/* Transcript Panel */}
          <div className="glass-card h-[calc(100vh-350px)] flex flex-col">
            <div className="p-4 border-b border-glass-border">
              <h3 className="font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Live Transcript
              </h3>
            </div>

            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4"
            >
              {transcript.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <p>No transcript yet.</p>
                  <p className="text-sm mt-2">The interview will appear here as it progresses.</p>
                </div>
              ) : (
                transcript.map((entry) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      'flex gap-3',
                      entry.sender === 'user' ? 'flex-row-reverse' : ''
                    )}
                  >
                    <div className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                      entry.sender === 'ai' ? 'bg-ai/20' : 'bg-primary/20'
                    )}>
                      {entry.sender === 'ai' ? (
                        <Bot className="w-4 h-4 text-ai" />
                      ) : (
                        <User className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    <div className={cn(
                      'max-w-[80%] p-3 rounded-xl text-sm',
                      entry.sender === 'ai'
                        ? 'bg-glass-light rounded-tl-none'
                        : 'bg-primary/10 rounded-tr-none'
                    )}>
                      <p className={entry.sender === 'ai' ? 'text-gray-200' : 'text-gray-200'}>
                        {entry.content}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>

          {/* Text Input */}
          <div className="glass-card p-4">
            <div className="relative">
              <textarea
                ref={textInputRef}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isListening ? speechTranscript || "I'm listening..." : "Type your answer here, or use microphone..."}
                className="w-full bg-glass-light border border-glass-border rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-primary/50 transition-colors resize-none"
                rows={3}
                disabled={isGeneratingQuestion || isTransitioning}
              />
              <button
                onClick={handleSubmitAnswer}
                disabled={!textInput.trim() || isGeneratingQuestion || isTransitioning}
                className={cn(
                  'absolute right-2 bottom-2 px-4 py-2 rounded-lg transition-all duration-300 flex items-center gap-2',
                  textInput.trim()
                    ? 'bg-primary text-white hover:bg-primary/80'
                    : 'bg-glass-light text-gray-400'
                )}
              >
                <span className="text-xs font-semibold">Submit Answer</span>
                <Send className="w-4 h-4" />
              </button>
            </div>
            {
              speechError && (
                <p className="text-xs text-red-400 mt-2">{speechError}</p>
              )
            }
          </div>
        </div>
      </div>
    </div >
  );
}

// Phase Progress Component
function PhaseProgress({ currentPhase }: { currentPhase: InterviewPhase }) {
  const phases: InterviewPhase[] = ['INTRO', 'TECH_DEEP_DIVE', 'MCQ_ROUND', 'BAR_RAISER', 'EVALUATION'];
  const currentIndex = phases.indexOf(currentPhase);

  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-between">
        {phases.map((phase, index) => {
          const config = PHASE_CONFIG[phase];
          const isActive = index === currentIndex;
          const isPast = index < currentIndex;

          return (
            <div key={phase} className="flex items-center">
              <div className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg transition-all',
                isActive ? 'bg-primary/20 border border-primary/30' :
                  isPast ? 'bg-green-500/10 border border-green-500/30' :
                    'bg-glass-light'
              )}>
                <div className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium',
                  isActive ? 'bg-primary text-white' :
                    isPast ? 'bg-green-500 text-white' :
                      'bg-glass-heavy text-gray-400'
                )}>
                  {isPast ? '✓' : index + 1}
                </div>
                <span className={cn(
                  'text-sm hidden sm:inline',
                  isActive ? 'text-primary font-medium' :
                    isPast ? 'text-green-400' :
                      'text-gray-400'
                )}>
                  {config.label}
                </span>
              </div>

              {index < phases.length - 1 && (
                <div className={cn(
                  'w-8 h-0.5 mx-1',
                  isPast ? 'bg-green-500' : 'bg-glass-heavy'
                )} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}


