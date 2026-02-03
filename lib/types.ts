// ==========================================
// INTERVUE AI - TypeScript Type Definitions
// ==========================================

// ==========================================
// Resume Types
// ==========================================

export interface Profile {
  name: string;
  email: string;
  phone?: string;
  location?: string;
  title: string;
  summary: string;
  linkedin?: string;
  github?: string;
  website?: string;
  photoUrl?: string; // Passport-size photo for resume templates
}

export interface Skills {
  languages: string[];
  frameworks: string[];
  libraries: string[];
  databases: string[];
  cloud: string[];
  ml_ai: string[];
  system_design: string[];
  devops: string[];
  tools: string[];
}

export interface Experience {
  company: string;
  role: string;
  start_date: string;
  end_date: string;
  current: boolean;
  description: string;
  achievements: string[];
  tech_stack: string[];
  location?: string;
  impact_metrics?: ImpactMetric[];
}

export interface ImpactMetric {
  metric: string;
  value: string;
  context?: string;
}

export interface Project {
  name: string;
  description: string;
  tech_stack: string[];
  role?: string;
  github_url?: string;
  demo_url?: string;
  key_features: string[];
  challenges?: string[];
  outcomes?: string[];
}

export interface Education {
  institution: string;
  degree: string;
  field: string;
  start_date: string;
  end_date: string;
  gpa?: string;
  relevant_coursework?: string[];
}

export interface ConfidenceSignal {
  level: 'strong' | 'moderate' | 'weak' | 'vague';
  reason: string;
  suggestion?: string;
}

export type TemplateId = 'traditional' | 'modern' | 'hybrid' | 'skill-based' | 'executive';

export interface DesignSettings {
  colorScheme: 'standard' | 'blue' | 'teal' | 'navy' | 'purple';
  font: 'inter' | 'calibri' | 'arial' | 'lato' | 'roboto' | 'garamond' | 'georgia' | 'montserrat' | 'serif' | 'merriweather' | 'playfair' | 'source' | 'ibm' | 'pop' | 'mono' | 'open_sans' | 'roboto_slab' | 'ubuntu' | 'lora' | 'poppins' | 'source_code' | 'oswald' | 'raleway' | 'noto';
  showPhoto: boolean;
}

export interface ResumeData {
  profile: Profile;
  skills: Skills;
  experience: Experience[];
  projects: Project[];
  education?: Education[];
  confidence_map: Record<string, ConfidenceSignal>;
  gap_signals: string[];
  raw_text?: string;
  extracted_at: string;
  templateId?: TemplateId;
  designSettings?: DesignSettings;
  intelligence_profile?: IntelligenceProfile; // Phase 27: Deep Intelligence
}

export interface ResumeUploadState {
  file: File | null;
  isProcessing: boolean;
  progress: number;
  error: string | null;
}

// ==========================================
// Phase 27 Intelligence Core Types
// ==========================================

export interface CandidateGraph {
  skills: SkillNode[];
  experience_credibility: number; // 0-100
  strength_map: string[];
  weakness_map: string[];
}

export interface SkillNode {
  name: string;
  category: string;
  depth_level: 'theoretical' | 'practical' | 'expert';
  years: number;
  evidence_projects: string[]; // Names of projects where this was used
  evidence_roles: string[]; // Names of roles
}

export interface QuestionBank {
  written_test: WrittenQuestion[];
  mcq_set: MCQQuestion[];
  coding_challenge: CodingChallenge;
}

export interface WrittenQuestion {
  id: string;
  topic: string;
  question: string;
  evaluation_criteria: string[];
  starterCode?: string;
  testCases?: TestCase[];
  similarQuestions?: string[];
}

export interface CodingChallenge {
  title: string;
  description: string;
  starter_code: string;
  test_cases: TestCase[];
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface TestCase {
  input: string;
  expected: string;
  hidden: boolean;
}

export interface IntelligenceProfile {
  graph: CandidateGraph;
  question_bank: QuestionBank;
  generated_at: string;
}

// ==========================================
// Interview State Machine Types
// ==========================================

export type InterviewPhase =
  | 'INIT'
  | 'INTRO'
  | 'TECH_DEEP_DIVE'
  | 'MCQ_ROUND'
  | 'BAR_RAISER'
  | 'EVALUATION'
  | 'END';

export interface PhaseConfig {
  name: string;
  description: string;
  duration_estimate: number; // in seconds
  allowed_question_types: QuestionType[];
  scoring_weight: Record<string, number>;
  transition_rules: TransitionRule[];
}

export interface TransitionRule {
  condition: string;
  next_phase: InterviewPhase;
  trigger: 'answer_submitted' | 'time_elapsed' | 'manual' | 'score_threshold';
}

export interface QuestionType {
  type: 'open_ended' | 'technical' | 'behavioral' | 'system_design' | 'mcq' | 'rapid_fire';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
}

// ==========================================
// Interview Session Types
// ==========================================

export interface InterviewSession {
  id: string;
  resume_data: ResumeData;
  current_phase: InterviewPhase;
  transcript: TranscriptEntry[];
  answers: Answer[];
  scores: InterviewScores;
  start_time: string;
  end_time?: string;
  status: 'active' | 'paused' | 'completed' | 'abandoned';
  config: InterviewConfig;
  screening_results?: ScreeningResults; // Phase 30: Integration
}

export interface ScreeningResults {
  written_score: number;
  mcq_score: number;
  coding_score: number;
  intelligence_profile: IntelligenceProfile;
}

export interface InterviewConfig {
  difficulty_override?: 'easier' | 'standard' | 'harder';
  focus_areas?: string[];
  skip_mcq?: boolean;
  skip_bar_raiser?: boolean;
  time_limit?: number; // in minutes
  voice_enabled: boolean;
  avatar_enabled: boolean;
}

export interface TranscriptEntry {
  id: string;
  timestamp: string;
  sender: 'user' | 'ai' | 'system';
  content: string;
  audio_url?: string;
  duration?: number;
  phase: InterviewPhase;
}

export interface Answer {
  id: string;
  question_id: string;
  question_type: QuestionType['type'];
  content: string;
  audio_url?: string;
  duration: number;
  timestamp: string;
  phase: InterviewPhase;
  evaluation?: AnswerEvaluation;
}

export interface AnswerEvaluation {
  score: number;
  feedback: string;
  keywords_found: string[];
  keywords_missing: string[];
  depth_score: number;
  clarity_score: number;
  technical_accuracy: number;
  confidence_score: number;
  cultural_fit_score: number;
  flags: string[];
  should_follow_up: boolean;
  follow_up_reason?: string;
}

// ==========================================
// Interview Question Types (Orchestration)
// ==========================================

export interface InterviewQuestion {
  id: string;
  phase: InterviewPhase;
  type: 'intro' | 'technical' | 'behavioral' | 'follow_up' | 'mcq' | 'system_design';
  content: string;
  expectedTopics?: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  parentQuestionId?: string;  // For follow-ups
  timestamp: string;
}

// Phase Configuration for Orchestration
export interface PhaseOrchestratorConfig {
  phase: InterviewPhase;
  minQuestions: number;
  maxQuestions: number;
  maxFollowUpsPerQuestion: number;
  questionTypes: InterviewQuestion['type'][];
}

export const PHASE_ORCHESTRATOR_CONFIGS: Record<InterviewPhase, PhaseOrchestratorConfig> = {
  INIT: {
    phase: 'INIT',
    minQuestions: 0,
    maxQuestions: 0,
    maxFollowUpsPerQuestion: 0,
    questionTypes: []
  },
  INTRO: {
    phase: 'INTRO',
    minQuestions: 1,
    maxQuestions: 2,
    maxFollowUpsPerQuestion: 1,
    questionTypes: ['intro', 'behavioral']
  },
  TECH_DEEP_DIVE: {
    phase: 'TECH_DEEP_DIVE',
    minQuestions: 3,
    maxQuestions: 5,
    maxFollowUpsPerQuestion: 1,
    questionTypes: ['technical', 'follow_up', 'system_design']
  },
  MCQ_ROUND: {
    phase: 'MCQ_ROUND',
    minQuestions: 5,
    maxQuestions: 10,
    maxFollowUpsPerQuestion: 0,
    questionTypes: ['mcq']
  },
  BAR_RAISER: {
    phase: 'BAR_RAISER',
    minQuestions: 2,
    maxQuestions: 3,
    maxFollowUpsPerQuestion: 1,
    questionTypes: ['behavioral', 'technical']
  },
  EVALUATION: {
    phase: 'EVALUATION',
    minQuestions: 0,
    maxQuestions: 0,
    maxFollowUpsPerQuestion: 0,
    questionTypes: []
  },
  END: {
    phase: 'END',
    minQuestions: 0,
    maxQuestions: 0,
    maxFollowUpsPerQuestion: 0,
    questionTypes: []
  }
};

// ==========================================
// Scoring Types
// ==========================================

export interface InterviewScores {
  overall: number;
  technical: TechnicalScore;
  communication: CommunicationScore;
  cultural_fit: CulturalFitScore;
  confidence: ConfidenceScore;
  breakdown: ScoreBreakdown;
}

export interface TechnicalScore {
  overall: number;
  dsa?: number;
  system_design?: number;
  domain_knowledge?: number;
  problem_solving?: number;
}

export interface CommunicationScore {
  overall: number;
  clarity?: number;
  structure?: number;
  active_listening?: number;
  articulation?: number;
}

export interface CulturalFitScore {
  overall: number;
  ownership?: number;
  bias_for_action?: number;
  customer_obsession?: number;
  learning_agility?: number;
}

export interface ConfidenceScore {
  overall: number;
  consistency?: number;
  authenticity?: number;
  self_awareness?: number;
}

export interface ScoreBreakdown {
  by_phase: Record<InterviewPhase, number>;
  by_skill: Record<string, number>;
  trends: ScoreTrend[];
}

export interface ScoreTrend {
  phase: InterviewPhase;
  direction: 'improving' | 'stable' | 'declining';
  delta: number;
}

// ==========================================
// MCQ Engine Types
// ==========================================

export interface MCQQuestion {
  id: string;
  skill: string;
  difficulty: QuestionType['difficulty'];
  question: string;
  options: MCQOption[];
  correct_answer: number;
  explanation?: string;
  time_limit: number; // in seconds
}

export interface MCQOption {
  id: number;
  text: string;
  is_correct: boolean;
}

export interface MCQSession {
  questions: MCQQuestion[];
  current_index: number;
  answers: MCQAnswer[];
  time_remaining: number;
  status: 'pending' | 'active' | 'completed';
}

export interface MCQAnswer {
  question_id: string;
  selected_option: number;
  is_correct: boolean;
  time_taken: number;
}

// ==========================================
// Real-time Analysis Types
// ==========================================

export interface RealtimeAnalysis {
  audio_level: number;
  silence_duration: number;
  filler_word_count: number;
  pace: number; // words per minute
  sentiment: 'positive' | 'neutral' | 'negative' | 'stressed';
  confidence_indicators: ConfidenceIndicator[];
  risk_flags: RiskFlag[];
}

export interface ConfidenceIndicator {
  type: 'pause' | 'self_correction' | 'hedge_words' | 'uncertainty';
  count: number;
  severity: 'low' | 'medium' | 'high';
}

export interface RiskFlag {
  type: 'overstated_skill' | 'inconsistency' | 'vague_claim' | 'contradiction';
  description: string;
  related_content: string;
  severity: 'low' | 'medium' | 'high';
}

// ==========================================
// Report Types
// ==========================================

export interface InterviewReport {
  session_id: string;
  generated_at: string;
  verdict: Verdict;
  skill_heatmap: SkillHeatmapItem[];
  resume_truth_check: ResumeTruthCheck;
  strengths: string[];
  improvements: string[];
  recommended_prep: RecommendedPrep;
  transcript_summary: string;
}

export type Verdict = 'HIRE' | 'LEAN_HIRE' | 'LEAN_NO_HIRE' | 'NO_HIRE';

export interface SkillHeatmapItem {
  skill: string;
  level: 'strong' | 'acceptable' | 'weak' | 'misrepresented';
  score: number;
  evidence: string[];
}

export interface ResumeTruthCheck {
  overstated: TruthCheckItem[];
  undersold: TruthCheckItem[];
  rewrite_suggestions: RewriteSuggestion[];
}

export interface TruthCheckItem {
  claim: string;
  reality: string;
  severity: 'minor' | 'major' | 'critical';
}

export interface RewriteSuggestion {
  original: string;
  suggested: string;
  reason: string;
}

export interface RecommendedPrep {
  priority: 'high' | 'medium' | 'low';
  areas: string[];
  resources: Resource[];
  estimated_weeks: number;
}

export interface Resource {
  type: 'course' | 'article' | 'practice' | 'book' | 'video';
  title: string;
  url?: string;
  description: string;
}

// ==========================================
// Audio/Voice Types
// ==========================================

export type AudioState = 'idle' | 'listening' | 'processing' | 'speaking' | 'error';

export interface AudioConfig {
  sample_rate: number;
  channel_count: number;
  echo_cancellation: boolean;
  noise_suppression: boolean;
  auto_gain_control: boolean;
}

export interface WaveformData {
  buffer: Float32Array;
  peaks: number[];
  average_amplitude: number;
  max_amplitude: number;
}

// ==========================================
// API Types
// ==========================================

export interface GeminiRequest {
  system_prompt: string;
  resume_context: ResumeData;
  interview_phase: InterviewPhase;
  candidate_last_answer: string;
  confidence_signals: Record<string, ConfidenceSignal>;
  conversation_history: TranscriptEntry[];
}

export interface GeminiResponse {
  text: string;
  suggested_questions?: string[];
  phase_transition?: InterviewPhase;
  confidence_delta?: number;
}

export interface ResumeParseRequest {
  file_content: string;
  file_type: 'pdf' | 'docx' | 'txt';
}

export interface ResumeParseResponse {
  success: boolean;
  data?: ResumeData;
  error?: string;
  confidence_score: number;
}

// ==========================================
// UI State Types
// ==========================================

export interface UIState {
  sidebar_open: boolean;
  show_settings: boolean;
  show_help: boolean;
  theme: 'dark' | 'light';
  animations_enabled: boolean;
}

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}
// ==========================================
// Job Board Types
// ==========================================

export interface JobListing {
  id: string;
  source: 'adzuna' | 'remotive' | 'ats' | 'mock';
  sourceId: string;
  title: string;
  company: string;
  location: string;
  country: string; // Explicit country for filtering
  isRemote: boolean;
  isIndia: boolean; // Flag for priority filtering
  salary_min?: number;
  salary_max?: number;
  salary_currency?: string;
  description: string;
  requirements: string[]; // Extracted list of skills/requirements
  apply_url: string;
  posted_at: string;
  experience_level?: 'Intern' | 'Junior' | 'Mid' | 'Senior' | 'Lead' | 'Executive';
  job_type?: 'Full-time' | 'Contract' | 'Part-time' | 'Freelance';
  skills_detected?: string[]; // For matching
}

export interface JobApplication {
  id: string;
  userId: string;
  jobId: string;
  job: JobListing; // Snapshot of job details
  status: 'saved' | 'applied' | 'interviewing' | 'offer' | 'rejected' | 'archived';
  applied_at?: string;
  resumeVersionId?: string;
  coverLetterId?: string;
  notes?: string;
  matchScore?: JobMatchScore;
}

export interface JobMatchScore {
  overall: number; // 0-100
  skills: number;
  experience: number;
  education: number;
  missingSkills: string[];
  matchingSkills: string[];
  analysis: string; // AI generated reasoning
}

export interface JobFilters {
  query?: string;
  location?: string;
  isRemote?: boolean;
  jobType?: string[];
  experienceLevel?: string[];
  salaryMin?: number;
  sortBy?: 'relevance' | 'date' | 'salary';
}
