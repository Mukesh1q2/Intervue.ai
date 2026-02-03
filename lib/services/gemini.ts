// ==========================================
// INTERVUE AI - Gemini AI Service
// ==========================================

import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  ResumeData,
  InterviewPhase,
  TranscriptEntry,
  Answer,
  GeminiRequest,
  GeminiResponse,
  ConfidenceSignal,
  InterviewQuestion,
  AnswerEvaluation,
  IntelligenceProfile,
  PHASE_ORCHESTRATOR_CONFIGS
} from '@/lib/types';
// MASTER_SYSTEM_PROMPT moved to prompts - using inline fallback
const MASTER_SYSTEM_PROMPT = "You are an expert AI interviewer and resume analyzer.";
import {
  SYSTEM_PROMPTS,
  buildQuestionPrompt,
  buildClassificationPrompt,
  buildDeviationResponsePrompt,
  buildFollowUpPrompt,
  buildEvaluationPrompt,
  buildMCQPrompt,
  buildVerdictPrompt,
  AnswerClassification,
  getModelForTask,
  GeminiTask
} from '@/lib/prompts/interview-prompts';

interface GeminiConfig {
  apiKey: string;
  proModel: string;
  flashModel: string;
  temperature: number;
  maxOutputTokens: number;
}

class GeminiService {
  private client: GoogleGenerativeAI | null = null;
  private proModel: ReturnType<GoogleGenerativeAI['getGenerativeModel']> | null = null;
  private flashModel: ReturnType<GoogleGenerativeAI['getGenerativeModel']> | null = null;
  private config: GeminiConfig;

  constructor(config?: Partial<GeminiConfig>) {
    this.config = {
      apiKey: config?.apiKey || process.env.GEMINI_API_KEY || '',
      proModel: config?.proModel || 'gemini-1.5-pro-001',
      flashModel: config?.flashModel || 'gemini-1.5-flash-001',
      temperature: config?.temperature || 0.7,
      maxOutputTokens: config?.maxOutputTokens || 1024,
    };

    if (this.config.apiKey) {
      this.client = new GoogleGenerativeAI(this.config.apiKey);

      // Initialize Pro model (for question generation, evaluation, verdicts)
      this.proModel = this.client.getGenerativeModel({
        model: this.config.proModel,
        generationConfig: {
          temperature: this.config.temperature,
          maxOutputTokens: this.config.maxOutputTokens,
        }
      });

      // Initialize Flash model (for classification, follow-ups, MCQ)
      this.flashModel = this.client.getGenerativeModel({
        model: this.config.flashModel,
        generationConfig: {
          temperature: 0.5, // Lower temp for classification
          maxOutputTokens: 512,
        }
      });
    }
  }

  private getModel(task: GeminiTask) {
    const modelType = getModelForTask(task);
    return modelType === 'gemini-3-pro-preview' ? this.proModel : this.flashModel;
  }

  isConfigured(): boolean {
    return !!this.client && !!this.proModel && !!this.flashModel;
  }

  async classifyAnswer(
    currentQuestion: string,
    candidateAnswer: string
  ): Promise<AnswerClassification> {
    if (!this.flashModel) return { intent: 'ANSWER', relevanceScore: 100, confidenceLevel: 'high', isMeaningful: true };

    const prompt = buildClassificationPrompt(currentQuestion, candidateAnswer);
    try {
      const result = await this.flashModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: SYSTEM_PROMPTS.ANSWER_CLASSIFICATION + '\n\n' + prompt }] }]
      });
      const response = await result.response;
      const text = response.text().trim().replace(/```json\n|\n```/g, '');
      return JSON.parse(text);
    } catch (error) {
      console.error('Classification error:', error);
      return { intent: 'ANSWER', relevanceScore: 100, confidenceLevel: 'high', isMeaningful: true };
    }
  }

  async generateDeviationResponse(
    classification: AnswerClassification,
    currentQuestion: string
  ): Promise<string> {
    if (!this.flashModel) return "I see. Let's continue.";

    const prompt = buildDeviationResponsePrompt(classification, currentQuestion);
    try {
      const result = await this.flashModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: SYSTEM_PROMPTS.DEVIATION_HANDLER + '\n\n' + prompt }] }]
      });
      const response = await result.response;
      return response.text().trim().replace(/^["']|["']$/g, '');
    } catch (error) {
      return "Let's move on.";
    }
  }

  async generatePhaseQuestion(
    phase: InterviewPhase,
    resumeData: ResumeData,
    previousQuestions: InterviewQuestion[],
    previousAnswers: Answer[],
    screeningResults?: import('@/lib/types').ScreeningResults
  ): Promise<{ content: string; type: InterviewQuestion['type']; difficulty: InterviewQuestion['difficulty'] }> {
    if (!this.proModel) {
      return this.getPhaseQuestionFallback(phase);
    }

    const lastAnswer = previousAnswers.length > 0 ? previousAnswers[previousAnswers.length - 1].content : undefined;
    const prompt = buildQuestionPrompt(phase, resumeData, previousQuestions, lastAnswer, screeningResults);

    try {
      const result = await this.proModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: SYSTEM_PROMPTS.QUESTION_GENERATION + '\n\n' + prompt }] }]
      });
      const response = await result.response;
      const content = response.text().trim().replace(/^["']|["']$/g, ''); // Pro just returns text

      const config = PHASE_ORCHESTRATOR_CONFIGS[phase];
      return {
        content,
        type: config.questionTypes[0] || 'technical', // Default to first allowed type
        difficulty: 'medium'
      };
    } catch (error) {
      console.error('generatePhaseQuestion error:', error);
      return this.getPhaseQuestionFallback(phase);
    }
  }

  async generateFollowUp(
    resumeData: ResumeData,
    lastAnswer: string,
    questionType: string,
    phase: InterviewPhase
  ): Promise<string> {
    if (!this.flashModel) {
      return this.getFollowUpFallback(lastAnswer);
    }

    const previousQ = "Recalled from context"; // Ideally passed in, but we might not have it in legacy signature
    const prompt = buildFollowUpPrompt(previousQ, lastAnswer);

    try {
      const result = await this.flashModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: SYSTEM_PROMPTS.FOLLOW_UP + '\n\n' + prompt }] }]
      });
      const response = await result.response;
      return response.text().trim().replace(/^["']|["']$/g, '');
    } catch (error) {
      return this.getFollowUpFallback(lastAnswer);
    }
  }

  /* Legacy method - kept for interface compatibility but unused in new flow */
  async generateInterviewQuestion(request: GeminiRequest): Promise<GeminiResponse> {
    return this.getFallbackResponse(request);
  }

  /**
   * Generate a context-aware question for current phase
   * This considers previous questions to avoid repetition
   */
  private getPhaseQuestionFallback(phase: InterviewPhase): { content: string; type: InterviewQuestion['type']; difficulty: InterviewQuestion['difficulty'] } {
    const fallbacks: Record<InterviewPhase, string> = {
      INIT: 'Welcome! Tell me about yourself.',
      INTRO: 'Walk me through your background and what led you to this field.',
      TECH_DEEP_DIVE: 'Describe a challenging technical problem you solved recently.',
      MCQ_ROUND: 'What is the time complexity of binary search?',
      BAR_RAISER: 'Tell me about a time you had to make a difficult decision with incomplete information.',
      EVALUATION: 'Thank you for your time.',
      END: 'Interview complete.'
    };

    return {
      content: fallbacks[phase] || 'Tell me about yourself.',
      type: phase === 'INTRO' ? 'intro' : 'technical',
      difficulty: 'medium'
    };
  }

  async generateMCQ(
    skill: string,
    difficulty: 'easy' | 'medium' | 'hard',
    resumeData: ResumeData
  ): Promise<{
    question: string;
    options: Array<{ id: number; text: string; isCorrect: boolean }>;
    explanation: string;
  } | null> {
    if (!this.flashModel) {
      return null;
    }

    const prompt = buildMCQPrompt(skill, difficulty);

    try {
      const result = await this.flashModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }] // MCQ doesn't need system prompt, instruction is in user prompt
      });
      const response = await result.response;
      const text = response.text().trim().replace(/```json\n|\n```/g, '');
      const parsed = JSON.parse(text);

      return {
        question: parsed.question,
        options: parsed.options.map((opt: string, i: number) => ({
          id: i,
          text: opt,
          isCorrect: i === parsed.correctIndex
        })),
        explanation: parsed.explanation || 'Correct answer based on standard technical concepts.'
      };
    } catch (error) {
      console.error('MCQ generation error:', error);
      return null;
    }
  }

  async evaluateAnswer(
    question: string,
    answer: string,
    resumeData: ResumeData
  ): Promise<{
    score: number;
    feedback: string;
    keywordsFound: string[];
    keywordsMissing: string[];
    depthScore: number;
    clarityScore: number;
    technicalAccuracy: number;
    confidenceScore: number;
    culturalFitScore: number;
    flags: string[];
    shouldFollowUp: boolean;
    followUpReason?: string;
  }> {
    if (!this.proModel) {
      return this.getFallbackEvaluation(answer);
    }

    const skills = [
      ...resumeData.skills.languages.slice(0, 5),
      ...resumeData.skills.frameworks.slice(0, 3)
    ];

    const prompt = buildEvaluationPrompt(question, answer, skills);

    try {
      const result = await this.proModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: SYSTEM_PROMPTS.EVALUATION + '\n\n' + prompt }] }]
      });
      const response = await result.response;
      const text = response.text().trim().replace(/```json\n|\n```/g, '');
      const evaluation = JSON.parse(text);

      return {
        score: evaluation.score,
        feedback: evaluation.feedback || 'Good attempt.',
        keywordsFound: evaluation.keywordsFound || [],
        keywordsMissing: evaluation.keywordsMissing || [],
        depthScore: evaluation.depthScore || 0,
        clarityScore: evaluation.clarityScore || 0,
        technicalAccuracy: evaluation.technicalAccuracy || 0,
        confidenceScore: evaluation.confidenceScore || 0,
        culturalFitScore: evaluation.culturalFitScore || 0,
        flags: evaluation.flags || [],
        shouldFollowUp: evaluation.shouldFollowUp || false,
        followUpReason: evaluation.followUpReason
      };
    } catch (error) {
      console.error('Evaluation error:', error);
      return this.getFallbackEvaluation(answer);
    }
  }

  async generateFinalReport(
    sessionId: string,
    resumeData: ResumeData,
    answers: Answer[],
    transcript: TranscriptEntry[]
  ): Promise<{
    verdict: 'HIRE' | 'LEAN_HIRE' | 'LEAN_NO_HIRE' | 'NO_HIRE';
    skillHeatmap: Array<{ skill: string; level: 'strong' | 'good' | 'weak' | 'missing'; score: number; evidence: string[] }>;
    strengths: string[];
    improvements: string[];
    resumeTruthCheck: { overstated: string[]; undersold: string[]; rewriteSuggestions: string[] };
    culturalFit: { score: number; signals: string[] };
    summary: string;
  }> {
    if (!this.proModel) {
      return this.getFallbackReport();
    }

    // Calculate aggregated scores
    const technical = answers.reduce((acc, a) => acc + (a.evaluation?.technical_accuracy || 0), 0) / (answers.length || 1);
    const communications = answers.reduce((acc, a) => acc + (a.evaluation?.clarity_score || 0), 0) / (answers.length || 1);
    const overall = answers.reduce((acc, a) => acc + (a.evaluation?.score || 0), 0) / (answers.length || 1);

    const prompt = buildVerdictPrompt(
      { overall, technical, communication: communications },
      answers.map(a => `Q: ${a.content} | Score: ${a.evaluation?.score || 0}`)
    );

    try {
      const result = await this.proModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: SYSTEM_PROMPTS.FINAL_VERDICT + '\n\n' + prompt }] }]
      });
      const response = await result.response;
      const text = response.text().trim().replace(/```json\n|\n```/g, '');
      const parsed = JSON.parse(text);

      return {
        verdict: parsed.verdict || 'LEAN_HIRE',
        skillHeatmap: [
          { skill: 'Core Skills', level: 'good', score: technical, evidence: ['Interview performance'] }
        ],
        strengths: parsed.reasoning || ['Good communication'],
        improvements: ['Deepen system design knowledge'],
        resumeTruthCheck: { overstated: [], undersold: [], rewriteSuggestions: [] },
        culturalFit: { score: 80, signals: ['Ownership'] },
        summary: parsed.reasoning?.join(' ') || 'Candidate performed well.'
      };
    } catch (error) {
      console.error('Final Report error:', error);
      return this.getFallbackReport();
    }
  }



  private getFallbackResponse(request: GeminiRequest): GeminiResponse {
    const fallbackQuestions: Record<InterviewPhase, string[]> = {
      INIT: ['Welcome! Let\'s begin. Tell me about yourself and what you\'re looking for in your next role.'],
      INTRO: ['Walk me through your background and what led you to software engineering.'],
      TECH_DEEP_DIVE: ['Describe a challenging technical problem you solved recently and how you approached it.'],
      MCQ_ROUND: ['Let\'s test your knowledge. What is the time complexity of binary search?'],
      BAR_RAISER: ['Tell me about a time you had to make a difficult decision with incomplete information.'],
      EVALUATION: ['Thank you for your time. We\'ll be in touch with next steps.'],
      END: ['Interview complete.']
    };

    const questions = fallbackQuestions[request.interview_phase] || ['Tell me about yourself.'];
    return {
      text: questions[0],
      phase_transition: undefined // Do not auto-transition on fallback
    };
  }

  private getFollowUpFallback(lastAnswer: string): string {
    if (lastAnswer.length < 50) {
      return 'Can you elaborate on that? What specific challenges did you face?';
    }
    return 'What was the outcome of that? How did you measure success?';
  }

  private getFallbackEvaluation(answer: string) {
    const wordCount = answer.split(/\s+/).length;
    const hasTechnicalTerms = /\b(api|database|microservice|container|algorithm|optimization|scaling)\b/i.test(answer);

    return {
      score: Math.min(50 + (hasTechnicalTerms ? 20 : 0) + (wordCount > 50 ? 15 : 0), 85),
      feedback: 'Answer shows basic understanding. Consider providing more specific examples and metrics.',
      keywordsFound: hasTechnicalTerms ? ['technical concepts'] : [],
      keywordsMissing: [],
      depthScore: wordCount > 100 ? 70 : 50,
      clarityScore: wordCount > 20 ? 75 : 60,
      technicalAccuracy: hasTechnicalTerms ? 75 : 60,
      confidenceScore: 50,
      culturalFitScore: 50,
      flags: [],
      shouldFollowUp: false
    };
  }

  private getFallbackReport() {
    return {
      verdict: 'LEAN_HIRE' as const,
      skillHeatmap: [
        { skill: 'General Technical', level: 'good' as const, score: 72, evidence: ['Consistent performance across phases'] }
      ],
      strengths: ['Good communication skills', 'Shows enthusiasm', 'Technical foundation present'],
      improvements: ['Provide more specific metrics in answers', 'Practice system design scenarios'],
      resumeTruthCheck: {
        overstated: [],
        undersold: [],
        rewriteSuggestions: []
      },
      recommendedPrep: {
        priority: 'medium' as const,
        areas: ['System Design', 'Behavioral Questions'],
        resources: [],
        estimatedWeeks: 2
      },
      culturalFit: { score: 70, signals: ['Generally positive'] },
      summary: 'Candidate shows promise but needs more depth.'
    };
  }
  /**
   * Parses raw resume text into structured data using Gemini Flash.
   * Phase 4: Enhanced with retry logic and improved prompts.
   */
  async parseResume(text: string, retryCount = 0): Promise<ResumeData> {
    if (!this.flashModel) {
      console.error("Gemini Flash model not initialized. Missing API Key?");
      throw new Error("AI Service Unavailable");
    }

    // Phase 4: Enhanced prompt engineering
    const prompt = `
    You are an EXPERT Resume Parser with 15+ years experience in HR tech.
    
    CRITICAL EXTRACTION RULES:
    1. If you cannot find a name, look harder - check the first line, headers, or email prefix (john.doe@email.com → "John Doe")
    2. If still no name found, set name to "Candidate (Name Not Detected)" - NEVER leave empty
    3. For skills, extract EVERY technology mentioned ANYWHERE in the resume - not just skill sections
       - Include: programming languages, frameworks, databases, cloud platforms, tools
       - Look in: job descriptions, projects, education, certifications
    4. For experience, ALWAYS extract achievements even if not bulleted
       - Convert paragraphs into bullet points
       - Look for metrics, numbers, percentages, team sizes
    5. For titles, use the MOST RECENT job title, or infer from experience
    6. For summary, extract or generate a 2-3 sentence overview

    OUTPUT SCHEMA (strict JSON):
    {
      "profile": {
        "name": string (REQUIRED - extract from anywhere, even email),
        "email": string,
        "phone": string,
        "location": string,
        "title": string (current or most relevant role),
        "summary": string (professional summary - create one if missing),
        "linkedin": string,
        "github": string,
        "website": string
      },
      "experience": [
        {
          "company": string,
          "role": string,
          "start_date": string (YYYY-MM or Present),
          "end_date": string (YYYY-MM or Present),
          "current": boolean,
          "location": string,
          "description": string (brief overview),
          "achievements": string[] (3-5 bullet points, extract from paragraphs if needed)
        }
      ],
      "education": [
        {
          "institution": string,
          "degree": string,
          "field": string,
          "start_date": string (YYYY),
          "end_date": string (YYYY),
          "gpa": string
        }
      ],
      "skills": {
        "languages": string[] (programming languages ONLY),
        "frameworks": string[] (React, Angular, Django, etc.),
        "libraries": string[] (pandas, lodash, etc.),
        "databases": string[] (PostgreSQL, MongoDB, etc.),
        "cloud": string[] (AWS, GCP, Azure services),
        "tools": string[] (Git, Docker, etc.),
        "devops": string[] (CI/CD, Terraform, etc.),
        "system_design": string[] (microservices, REST, etc.),
        "ml_ai": string[] (TensorFlow, PyTorch, etc.)
      },
      "projects": [
         {
           "name": string,
           "description": string,
           "tech_stack": string[],
           "role": string,
           "github_url": string
         }
      ]
    }

    Resume Text:
    """
    ${text}
    """
    
    FINAL CHECKS:
    1. Ensure name is NOT empty - use email prefix as last resort
    2. Ensure at least 5 skills are extracted across all categories
    3. Format all dates as YYYY-MM
    4. Ensure JSON is valid - escape special characters
    `;

    try {
      const result = await this.flashModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      });
      const response = result.response;
      let jsonString = response.text().replace(/```json/g, '').replace(/```/g, '').trim();

      // Attempt generic parse
      let parsed: any;
      try {
        parsed = JSON.parse(jsonString);
      } catch (e) {
        console.warn("Gemini parse failed, attempting strict extraction", e);
        const match = jsonString.match(/\{[\s\S]*\}/);
        if (match) {
          parsed = JSON.parse(match[0]);
        } else {
          throw new Error("Failed to parse JSON from AI response");
        }
      }

      // Post-processing to ensure all required fields exist (fallback to empty)
      return {
        profile: {
          name: parsed.profile?.name || 'Candidate',
          email: parsed.profile?.email || '',
          phone: parsed.profile?.phone || '',
          location: parsed.profile?.location || '',
          title: parsed.profile?.title || 'Professional',
          summary: parsed.profile?.summary || '',
          linkedin: parsed.profile?.linkedin || '',
          github: parsed.profile?.github || '',
          website: parsed.profile?.website || ''
        },
        experience: Array.isArray(parsed.experience) ? parsed.experience : [],
        education: Array.isArray(parsed.education) ? parsed.education : [],
        skills: {
          languages: parsed.skills?.languages || [],
          frameworks: parsed.skills?.frameworks || [],
          libraries: parsed.skills?.libraries || [],
          databases: parsed.skills?.databases || [],
          cloud: parsed.skills?.cloud || [],
          tools: parsed.skills?.tools || [],
          devops: parsed.skills?.devops || [],
          system_design: parsed.skills?.system_design || [],
          ml_ai: parsed.skills?.ml_ai || []
        },
        projects: Array.isArray(parsed.projects) ? parsed.projects : [],
        confidence_map: {},
        gap_signals: [],
        extracted_at: new Date().toISOString()
      };

    } catch (error: any) {
      const errorMsg = error.message || '';

      // Phase 4: Retry logic with backoff for 429 errors
      if ((errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('Too Many')) && retryCount < 1) {
        console.warn(`[Gemini] Rate limited. Waiting 2s and retrying... (attempt ${retryCount + 1})`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        return this.parseResume(text, retryCount + 1);
      }

      console.error('Gemini Parse Error:', error);
      throw error;
    }
  }

  /**
   * Parses resume from image/PDF using multimodal capabilities
   */
  async parseResumeMultimodal(base64Data: string, mimeType: string): Promise<ResumeData> {
    if (!this.flashModel) {
      throw new Error("AI Service Unavailable");
    }

    const prompt = `
    You are an EXPERT Resume Parser. 
    EXTRACT structured data from this resume document image/file.
    
    Use the same strict output schema as text parsing:
    {
      "profile": { ... },
      "experience": [ ... ],
      "education": [ ... ],
      "skills": { ... },
      "projects": [ ... ]
    }
    `;

    try {
      const result = await this.flashModel.generateContent({
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Data
                }
              }
            ]
          }
        ]
      });

      const response = await result.response;
      let jsonString = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(jsonString);

      // Map to ResumeData schema (reuse logic or keep simple)
      return {
        profile: {
          name: parsed.profile?.name || 'Candidate',
          email: parsed.profile?.email || '',
          phone: parsed.profile?.phone || '',
          location: parsed.profile?.location || '',
          title: parsed.profile?.title || 'Professional',
          summary: parsed.profile?.summary || '',
          linkedin: parsed.profile?.linkedin || '',
          github: parsed.profile?.github || '',
          website: parsed.profile?.website || ''
        },
        experience: Array.isArray(parsed.experience) ? parsed.experience : [],
        education: Array.isArray(parsed.education) ? parsed.education : [],
        skills: {
          languages: parsed.skills?.languages || [],
          frameworks: parsed.skills?.frameworks || [],
          libraries: parsed.skills?.libraries || [],
          databases: parsed.skills?.databases || [],
          cloud: parsed.skills?.cloud || [],
          tools: parsed.skills?.tools || [],
          devops: parsed.skills?.devops || [],
          system_design: parsed.skills?.system_design || [],
          ml_ai: parsed.skills?.ml_ai || []
        },
        projects: Array.isArray(parsed.projects) ? parsed.projects : [],
        confidence_map: {},
        gap_signals: [],
        extracted_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Multimodal Parse Error:', error);
      throw error;
    }
  }
  /**
   * Phase 27: Deep Intelligence Generation
   * Builds Knowledge Graph and Question Bank from Resume Data
   */
  async generateDeepIntelligence(resumeData: ResumeData): Promise<IntelligenceProfile> {
    if (!this.flashModel) {
      throw new Error("AI Service Unavailable");
    }

    const prompt = `
    ANALYZE THIS CANDIDATE AND GENERATE AN INTELLIGENCE PROFILE.

    RESUME CONTEXT:
    ${JSON.stringify(resumeData, null, 2)}

    TASK:
    1. Build a Candidate Knowledge Graph (Skills, Credibility, Evidence).
    2. Generate a "Strength Map" and "Weakness Map".
    3. detailed Question Bank locked to their resume.

    OUTPUT SCHEMA (JSON ONLY):
    {
      "graph": {
        "skills": [
          { 
            "name": "Skill Name", 
            "category": "Frontend|Backend|DevOps|ML|etc", 
            "depth_level": "theoretical|practical|expert",
            "years": number,
            "evidence_projects": ["Project A"],
            "evidence_roles": ["Role B"]
          }
        ],
        "experience_credibility": 0-100,
        "strength_map": ["Strong in React due to X", "Good system design foundations"],
        "weakness_map": ["Lack of cloud experience", "No leadership signals"]
      },
      "question_bank": {
        "written_test": [
          {
            "id": "wq_1",
            "topic": "Core Concept",
            "question": "Deep conceptual question regarding [Skill]",
            "evaluation_criteria": ["mentioning A", "avoiding B"]
          },
          { "id": "wq_2", ... },
          { "id": "wq_3", ... }
        ],
        "mcq_set": [
          {
             "id": "mcq_1",
             "skill": "Skill",
             "difficulty": "medium",
             "question": "...",
             "options": [{ "id": 0, "text": "A", "isCorrect": true }, ...],
             "correct_answer": 0,
             "explanation": "..."
          },
           // Generate 5 MCQs
        ],
        "coding_challenge": {
          "title": "Problem Title",
          "description": "Problem Description",
          "starter_code": "function solution() { ... }",
          "difficulty": "medium",
          "test_cases": [
            { "input": "...", "expected": "...", "hidden": false }
          ]
        }
      }
    }
    `;

    try {
      const result = await this.flashModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: SYSTEM_PROMPTS.INTELLIGENCE_GENERATION + '\n\n' + prompt }] }]
      });

      const response = await result.response;
      let text = response.text().trim().replace(/```json\n|\n```/g, '');

      // Cleanup cleanup
      if (text.startsWith('```json')) text = text.slice(7);
      if (text.endsWith('```')) text = text.slice(0, -3);

      const parsed = JSON.parse(text);

      return {
        graph: parsed.graph,
        question_bank: parsed.question_bank,
        generated_at: new Date().toISOString()
      };

    } catch (error) {
      console.error("Deep Intelligence Generation Failed:", error);
      // Return a basic fallback structure if AI fails
      return {
        graph: { skills: [], experience_credibility: 50, strength_map: [], weakness_map: [] },
        question_bank: {
          written_test: [],
          mcq_set: [],
          coding_challenge: {
            title: "Default Challenge",
            description: "Write a function to reverse a string.",
            starter_code: "",
            difficulty: "easy",
            test_cases: []
          }
        },
        generated_at: new Date().toISOString()
      };
    }
  }
  async executeCode(
    code: string,
    language: string,
    context?: string
  ): Promise<{ output: string; isError: boolean }> {
    if (!this.flashModel) {
      return { output: 'Error: AI Execution Engine not initialized.', isError: true };
    }

    const prompt = `
    You are an AI Code Execution Engine. Your task is to act exclusively as a compiler/interpreter for the programming language: ${language}.
    
    INSTRUCTIONS:
    1. Parse and "execute" the provided code mentally given the language rules.
    2. Provide the EXACT console output that would appear in standard stdout.
    3. If there are syntax errors, runtime errors, or logical crashes, output the typical error message for that language.
    4. Do not include any markdown formatting, explanations, or conversational text. JUST the output.
    5. If the code implies an infinite loop, output "Error: Execution timed out (Infinite Loop detected)."
    
    CONTEXT (Optional problem description):
    ${context || 'None'}

    CODE TO EXECUTE:
    ${code}
    `;

    try {
      const result = await this.flashModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      });
      const response = await result.response;
      const output = response.text().trim();

      // Basic heuristic to detect error output
      const isError = /error|exception|traceback|undefined|failed/i.test(output) && output.length < 200;

      return { output, isError };
    } catch (error: any) {
      console.error('AI Execution Failed FULL DETAIL:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
      return { output: `System Error: ${error.message || 'Failed to execute code via AI backend.'}`, isError: true };
    }
  }
}

export const geminiService = new GeminiService();
export default GeminiService;
