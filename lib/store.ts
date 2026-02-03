// ==========================================
// INTERVUE AI - Zustand State Management
// ==========================================

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import {
  ResumeData,
  InterviewSession,
  InterviewPhase,
  AudioState,
  TranscriptEntry,
  Answer,
  MCQSession,
  InterviewScores,
  RealtimeAnalysis,
  Notification,
  UIState,
  MCQQuestion,
  Verdict,
  SkillHeatmapItem,
  InterviewQuestion,
  TemplateId,
  DesignSettings,
  Education
} from '@/lib/types';

// ==========================================
// Resume Store
// ==========================================

interface ResumeState {
  // Data
  resumeData: ResumeData | null;
  isProcessing: boolean;
  progress: number;
  error: string | null;

  // Actions
  setResumeData: (data: ResumeData) => void;
  updateProfile: (profile: Partial<ResumeData['profile']>) => void;
  updateSkills: (skills: Partial<ResumeData['skills']>) => void;
  addExperience: (experience: ResumeData['experience'][0]) => void;
  updateExperience: (index: number, experience: Partial<ResumeData['experience'][0]>) => void;
  removeExperience: (index: number) => void;
  addProject: (project: ResumeData['projects'][0]) => void;
  updateProject: (index: number, project: Partial<ResumeData['projects'][0]>) => void;
  removeProject: (index: number) => void;
  addEducation: (education: Education) => void;
  updateEducation: (index: number, education: Partial<Education>) => void;
  removeEducation: (index: number) => void;
  updateConfidenceMap: (key: string, signal: ResumeData['confidence_map'][string]) => void;
  setTemplate: (id: TemplateId) => void;
  updateDesignSettings: (settings: Partial<DesignSettings>) => void;

  // Processing
  setProcessing: (isProcessing: boolean) => void;
  setProgress: (progress: number) => void;
  setError: (error: string | null) => void;
  setIntelligenceProfile: (profile: import('@/lib/types').IntelligenceProfile) => void;
  reset: () => void;
}

export const useResumeStore = create<ResumeState>()(
  devtools(
    persist(
      (set) => ({
        resumeData: null,
        isProcessing: false,
        progress: 0,
        error: null,

        setResumeData: (data) => set({ resumeData: data, isProcessing: false, progress: 100 }),

        updateProfile: (profile) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            profile: { ...state.resumeData.profile, ...profile },
          } : null,
        })),

        updateSkills: (skills) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            skills: { ...state.resumeData.skills, ...skills },
          } : null,
        })),

        addExperience: (experience) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            experience: [...state.resumeData.experience, experience],
          } : null,
        })),

        updateExperience: (index, experience) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            experience: state.resumeData.experience.map((exp, i) =>
              i === index ? { ...exp, ...experience } : exp
            ),
          } : null,
        })),

        removeExperience: (index) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            experience: state.resumeData.experience.filter((_, i) => i !== index),
          } : null,
        })),

        addProject: (project) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            projects: [...state.resumeData.projects, project],
          } : null,
        })),

        updateProject: (index, project) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            projects: state.resumeData.projects.map((proj, i) =>
              i === index ? { ...proj, ...project } : proj
            ),
          } : null,
        })),

        removeProject: (index) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            projects: state.resumeData.projects.filter((_, i) => i !== index),
          } : null,
        })),

        addEducation: (education) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            education: [...(state.resumeData.education || []), education],
          } : null,
        })),

        updateEducation: (index, education) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            education: (state.resumeData.education || []).map((edu, i) =>
              i === index ? { ...edu, ...education } : edu
            ),
          } : null,
        })),

        removeEducation: (index) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            education: (state.resumeData.education || []).filter((_, i) => i !== index),
          } : null,
        })),

        updateConfidenceMap: (key, signal) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            confidence_map: {
              ...state.resumeData.confidence_map,
              [key]: signal,
            },
          } : null,
        })),

        setTemplate: (id) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            templateId: id
          } : null,
        })),

        updateDesignSettings: (settings) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            designSettings: { ...state.resumeData.designSettings || { colorScheme: 'standard', font: 'inter', showPhoto: false }, ...settings }
          } : null,
        })),

        setProcessing: (isProcessing) => set({ isProcessing }),
        setProgress: (progress) => set({ progress }),
        setError: (error) => set({ error, isProcessing: false }),
        setIntelligenceProfile: (profile) => set((state) => ({
          resumeData: state.resumeData ? {
            ...state.resumeData,
            intelligence_profile: profile
          } : null
        })),
        reset: () => set({ resumeData: null, isProcessing: false, progress: 0, error: null }),
      }),
      { name: 'resume-storage' }
    ),
    { name: 'resume-store' }
  )
);

// ==========================================
// Interview Store
// ==========================================

interface InterviewState {
  // Session
  session: InterviewSession | null;
  isActive: boolean;
  isPracticeMode: boolean; // NEW
  selectedRole: string | null; // NEW

  // Phase Management
  currentPhase: InterviewPhase;
  phaseStartTime: Date | null;
  phaseDuration: number;

  // Audio
  audioState: AudioState;
  audioLevel: number;

  // Content
  transcript: TranscriptEntry[];
  currentQuestion: InterviewQuestion | null;  // Changed from string to InterviewQuestion
  questions: InterviewQuestion[];              // NEW: All questions asked
  answers: Answer[];                           // NEW: All answers with evaluations  
  questionsInCurrentPhase: number;            // NEW: Counter for phase transition
  followUpsForCurrentQuestion: number;        // NEW: Follow-up counter
  isWaitingForAnswer: boolean;

  // Scoring
  scores: InterviewScores | null;
  realtimeAnalysis: RealtimeAnalysis;

  // MCQ
  mcqSession: MCQSession | null;
  showMCQ: boolean;

  // Report
  report: {
    verdict: Verdict | null;
    skillHeatmap: SkillHeatmapItem[];
    feedback: string;
  } | null;

  // Actions - Session
  startSession: (resumeData: ResumeData | null, config?: Partial<InterviewSession['config']>, screeningResults?: import('@/lib/types').ScreeningResults, practiceRole?: string) => void;
  endSession: () => void;
  pauseSession: () => void;
  resumeSession: () => void;
  restartSession: () => void;

  // Actions - Phase
  setPhase: (phase: InterviewPhase) => void;
  advancePhase: () => void;

  // Actions - Audio
  setAudioState: (state: AudioState) => void;
  setAudioLevel: (level: number) => void;

  // Actions - Transcript
  addTranscriptEntry: (entry: Omit<TranscriptEntry, 'id' | 'timestamp'>) => void;
  clearTranscript: () => void;

  // Actions - Questions (UPDATED for orchestration)
  setCurrentQuestion: (question: InterviewQuestion | null) => void;
  addQuestion: (question: InterviewQuestion) => void;
  addAnswer: (answer: Answer) => void;
  incrementQuestionsInPhase: () => void;
  incrementFollowUps: () => void;
  resetPhaseCounters: () => void;
  setWaitingForAnswer: (waiting: boolean) => void;
  recordAnswer: (answer: Omit<Answer, 'id' | 'timestamp'>) => void;

  // Actions - Scoring
  updateScores: (scores: Partial<InterviewScores>) => void;
  setRealtimeAnalysis: (analysis: Partial<RealtimeAnalysis>) => void;

  // Actions - MCQ
  startMCQ: (questions: MCQQuestion[]) => void;
  submitMCQAnswer: (questionId: string, selectedOption: number, isCorrect: boolean, timeTaken: number) => void;
  endMCQ: () => void;
  toggleMCQ: (show: boolean) => void;

  // Actions - Report
  setReport: (report: InterviewState['report']) => void;
  reset: () => void;
}

const PHASE_ORDER: InterviewPhase[] = [
  'INIT',
  'INTRO',
  'TECH_DEEP_DIVE',
  'MCQ_ROUND',
  'BAR_RAISER',
  'EVALUATION',
  'END',
];

export const useInterviewStore = create<InterviewState>()(
  devtools(
    (set, get) => ({
      session: null,
      isActive: false,
      currentPhase: 'INIT',
      phaseStartTime: null,
      phaseDuration: 0,
      audioState: 'idle',
      audioLevel: 0,
      transcript: [],
      currentQuestion: null,
      questions: [],
      answers: [],
      questionsInCurrentPhase: 0,
      followUpsForCurrentQuestion: 0,
      isWaitingForAnswer: false,
      scores: null,
      realtimeAnalysis: {
        audio_level: 0,
        silence_duration: 0,
        filler_word_count: 0,
        pace: 0,
        sentiment: 'neutral',
        confidence_indicators: [],
        risk_flags: [],
      },
      mcqSession: null,
      showMCQ: false,
      report: null,
      isPracticeMode: false,
      selectedRole: null,

      startSession: (resumeData, config, screeningResults, practiceRole) => {
        const session: InterviewSession = {
          id: crypto.randomUUID(),
          resume_data: resumeData as ResumeData, // Cast for practice mode compatibility
          current_phase: 'INIT',
          screening_results: screeningResults,
          transcript: [],
          answers: [],
          scores: {
            overall: 0,
            technical: {
              overall: 0,
              dsa: 0,
              system_design: 0,
              domain_knowledge: 0,
              problem_solving: 0,
            },
            communication: {
              overall: 0,
              clarity: 0,
              structure: 0,
              active_listening: 0,
              articulation: 0,
            },
            cultural_fit: {
              overall: 0,
              ownership: 0,
              bias_for_action: 0,
              customer_obsession: 0,
              learning_agility: 0,
            },
            confidence: {
              overall: 0,
              consistency: 0,
              authenticity: 0,
              self_awareness: 0,
            },
            breakdown: {
              by_phase: {
                INIT: 0,
                INTRO: 0,
                TECH_DEEP_DIVE: 0,
                MCQ_ROUND: 0,
                BAR_RAISER: 0,
                EVALUATION: 0,
                END: 0,
              },
              by_skill: {},
              trends: [],
            },
          },
          start_time: new Date().toISOString(),
          status: 'active',
          config: {
            voice_enabled: true,
            avatar_enabled: true,
            ...config,
          },
        };

        set({
          session,
          isActive: true,
          currentPhase: 'INTRO',
          phaseStartTime: new Date(),
          transcript: [],
          scores: session.scores,
          isPracticeMode: !!practiceRole,
          selectedRole: practiceRole || null,
        });
      },

      endSession: () => set((state) => ({
        isActive: false,
        currentPhase: 'END',
        session: state.session ? {
          ...state.session,
          end_time: new Date().toISOString(),
          status: 'completed',
          current_phase: 'END',
        } : null,
      })),

      pauseSession: () => set((state) => ({
        session: state.session ? {
          ...state.session,
          status: 'paused',
        } : null,
      })),

      resumeSession: () => set((state) => ({
        session: state.session ? {
          ...state.session,
          status: 'active',
        } : null,
      })),

      restartSession: () => {
        const { session, startSession } = get();
        if (session?.resume_data) {
          startSession(session.resume_data, session.config);
        }
      },

      setPhase: (phase) => set({
        currentPhase: phase,
        phaseStartTime: new Date(),
        phaseDuration: 0,
      }),

      advancePhase: () => {
        const { currentPhase } = get();
        const currentIndex = PHASE_ORDER.indexOf(currentPhase);
        if (currentIndex < PHASE_ORDER.length - 1) {
          const nextPhase = PHASE_ORDER[currentIndex + 1];
          set({
            currentPhase: nextPhase,
            phaseStartTime: new Date(),
            phaseDuration: 0,
          });
          return nextPhase;
        }
        return currentPhase;
      },

      setAudioState: (audioState) => set({ audioState }),
      setAudioLevel: (audioLevel) => set({ audioLevel }),

      addTranscriptEntry: (entry) => set((state) => ({
        transcript: [
          ...state.transcript,
          {
            ...entry,
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
          },
        ],
      })),

      clearTranscript: () => set({ transcript: [] }),

      // Orchestration Actions
      setCurrentQuestion: (currentQuestion) => set({
        currentQuestion,
        isWaitingForAnswer: !!currentQuestion,
        followUpsForCurrentQuestion: 0 // Reset follow-up counter on new question
      }),

      addQuestion: (question) => set((state) => ({
        questions: [...state.questions, question],
        currentQuestion: question,
        isWaitingForAnswer: true
      })),

      addAnswer: (answer) => set((state) => ({
        answers: [...state.answers, answer],
        isWaitingForAnswer: false
      })),

      incrementQuestionsInPhase: () => set((state) => ({
        questionsInCurrentPhase: state.questionsInCurrentPhase + 1
      })),

      incrementFollowUps: () => set((state) => ({
        followUpsForCurrentQuestion: state.followUpsForCurrentQuestion + 1
      })),

      resetPhaseCounters: () => set({
        questionsInCurrentPhase: 0,
        followUpsForCurrentQuestion: 0
      }),

      setWaitingForAnswer: (isWaitingForAnswer) => set({ isWaitingForAnswer }),

      recordAnswer: (answer) => set((state) => ({
        session: state.session ? {
          ...state.session,
          answers: [
            ...state.session.answers,
            {
              ...answer,
              id: crypto.randomUUID(),
              timestamp: new Date().toISOString(),
            },
          ],
        } : null,
      })),

      updateScores: (newScores) => set((state) => ({
        scores: state.scores ? {
          ...state.scores,
          ...newScores,
        } : null,
      })),

      setRealtimeAnalysis: (analysis) => set((state) => ({
        realtimeAnalysis: {
          ...state.realtimeAnalysis,
          ...analysis,
        },
      })),

      startMCQ: (questions) => set({
        mcqSession: {
          questions,
          current_index: 0,
          answers: [],
          time_remaining: questions[0]?.time_limit || 30,
          status: 'active',
        },
        showMCQ: true,
      }),

      submitMCQAnswer: (questionId, selectedOption, isCorrect, timeTaken) => set((state) => ({
        mcqSession: state.mcqSession ? {
          ...state.mcqSession,
          answers: [
            ...state.mcqSession.answers,
            { question_id: questionId, selected_option: selectedOption, is_correct: isCorrect, time_taken: timeTaken },
          ],
          current_index: state.mcqSession.current_index + 1,
          time_remaining: state.mcqSession.questions[state.mcqSession.current_index + 1]?.time_limit || 0,
        } : null,
      })),

      endMCQ: () => set({
        mcqSession: null,
        showMCQ: false,
      }),

      toggleMCQ: (show) => set({ showMCQ: show }),

      setReport: (report) => set({ report }),

      reset: () => set({
        session: null,
        isActive: false,
        isPracticeMode: false,
        selectedRole: null,
        currentPhase: 'INIT',
        phaseStartTime: null,
        phaseDuration: 0,
        audioState: 'idle',
        audioLevel: 0,
        transcript: [],
        currentQuestion: null,
        questions: [],
        answers: [],
        questionsInCurrentPhase: 0,
        followUpsForCurrentQuestion: 0,
        isWaitingForAnswer: false,
        scores: null,
        realtimeAnalysis: {
          audio_level: 0,
          silence_duration: 0,
          filler_word_count: 0,
          pace: 0,
          sentiment: 'neutral',
          confidence_indicators: [],
          risk_flags: [],
        },
        mcqSession: null,
        showMCQ: false,
        report: null,
      }),
    }),
    { name: 'interview-store' }
  )
);

// ==========================================
// UI Store
// ==========================================

interface UIStoreState extends UIState {
  ambient_mode_enabled: boolean;
  notifications: Notification[];

  // Actions
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSettings: () => void;
  toggleHelp: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleAnimations: () => void;
  toggleAmbientMode: () => void; // NEW

  // Notifications
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

export const useUIStore = create<UIStoreState>()(
  devtools(
    persist(
      (set) => ({
        sidebar_open: true,
        show_settings: false,
        show_help: false,
        theme: 'dark',
        animations_enabled: true,
        ambient_mode_enabled: true, // Default to true
        notifications: [],

        toggleSidebar: () => set((state) => ({ sidebar_open: !state.sidebar_open })),
        setSidebarOpen: (sidebar_open) => set({ sidebar_open }),
        toggleSettings: () => set((state) => ({ show_settings: !state.show_settings })),
        toggleHelp: () => set((state) => ({ show_help: !state.show_help })),
        setTheme: (theme) => set({ theme }),
        toggleAnimations: () => set((state) => ({ animations_enabled: !state.animations_enabled })),

        // Ambient Mode
        toggleAmbientMode: () => set((state) => ({ ambient_mode_enabled: !state.ambient_mode_enabled })),

        addNotification: (notification) => set((state) => ({
          notifications: [
            ...state.notifications,
            { ...notification, id: crypto.randomUUID() },
          ],
        })),

        removeNotification: (id) => set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        })),

        clearNotifications: () => set({ notifications: [] }),
      }),
      { name: 'ui-store' }
    ),
    { name: 'ui-store' }
  )
);

