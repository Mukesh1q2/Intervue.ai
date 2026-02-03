// ==========================================
// INTERVUE AI - Scoring Engine
// ==========================================

import { 
  InterviewScores, 
  TechnicalScore, 
  CommunicationScore, 
  CulturalFitScore, 
  ConfidenceScore,
  Answer,
  TranscriptEntry,
  ResumeData,
  InterviewPhase,
  ScoreBreakdown,
  ScoreTrend,
  Skills
} from '@/lib/types';

interface ScoringWeights {
  technical: Record<string, number>;
  communication: Record<string, number>;
  cultural_fit: Record<string, number>;
  confidence: Record<string, number>;
}

const DEFAULT_WEIGHTS: ScoringWeights = {
  technical: {
    dsa: 0.25,
    system_design: 0.30,
    domain_knowledge: 0.25,
    problem_solving: 0.20
  },
  communication: {
    clarity: 0.30,
    structure: 0.25,
    active_listening: 0.20,
    articulation: 0.25
  },
  cultural_fit: {
    ownership: 0.30,
    bias_for_action: 0.25,
    customer_obsession: 0.20,
    learning_agility: 0.25
  },
  confidence: {
    consistency: 0.35,
    authenticity: 0.35,
    self_awareness: 0.30
  }
};

class ScoringEngine {
  private weights: ScoringWeights;
  private scoreHistory: Map<InterviewPhase, number> = new Map();

  constructor(weights: Partial<ScoringWeights> = {}) {
    this.weights = { ...DEFAULT_WEIGHTS, ...weights };
  }

  evaluateAnswer(
    answer: Answer,
    resumeData: ResumeData
  ): {
    technical: number;
    communication: number;
    cultural_fit: number;
    confidence: number;
    overall: number;
  } {
    const { content, question_type } = answer;
    
    // Technical scoring
    const technical = this.calculateTechnicalScore(answer, resumeData);
    
    // Communication scoring
    const communication = this.calculateCommunicationScore(answer);
    
    // Cultural fit scoring
    const cultural_fit = this.calculateCulturalFitScore(answer);
    
    // Confidence scoring
    const confidence = this.calculateConfidenceScore(answer);
    
    // Overall score (weighted average)
    const overall = (
      technical * 0.40 +
      communication * 0.25 +
      cultural_fit * 0.20 +
      confidence * 0.15
    );

    return { technical, communication, cultural_fit, confidence, overall };
  }

  private calculateTechnicalScore(answer: Answer, resumeData: ResumeData): number {
    const { content, question_type } = answer;
    let score = 50; // Base score
    
    const words = content.toLowerCase().split(/\s+/);
    const wordCount = words.length;
    
    // Word count consideration
    if (wordCount >= 50 && wordCount <= 300) {
      score += 15; // Good length
    } else if (wordCount > 300) {
      score += 10; // Maybe too verbose
    } else if (wordCount < 50) {
      score -= 10; // Too brief
    }

    // Technical keyword detection
    const technicalKeywords = this.detectTechnicalKeywords(content);
    const resumeSkills = this.flattenSkills(resumeData.skills);
    
    const relevantSkills = this.getRelevantSkills(question_type, resumeSkills);
    const skillsMentioned = technicalKeywords.filter(skill => 
      relevantSkills.some(rs => rs.toLowerCase().includes(skill.toLowerCase()))
    );

    score += Math.min(skillsMentioned.length * 5, 20);

    // Concept depth indicators
    const depthIndicators = [
      /\b(architecture|design|pattern|trade-off|optimization|scalability|performance)\b/i,
      /\b(because|therefore|however|although|while)\b/i, // Complex sentences
      /\b(metrics|benchmarks|measured|demonstrated|achieved)\b/i, // Results oriented
    ];

    const depthCount = depthIndicators.filter(p => p.test(content)).length;
    score += Math.min(depthCount * 5, 15);

    // Question-specific scoring
    if (question_type === 'technical') {
      // For technical questions, check for specific technical concepts
      if (/\b(algorithm|complexity|O\([n^0-9]+\)|data structure)\b/i.test(content)) {
        score += 10;
      }
    }

    if (question_type === 'system_design') {
      // System design should mention components, scalability, trade-offs
      if (/\b(service|api|database|cache|queue|load balancer|scaling)\b/i.test(content)) {
        score += 10;
      }
    }

    return Math.min(Math.max(score, 0), 100);
  }

  private calculateCommunicationScore(answer: Answer): number {
    const { content } = answer;
    let score = 50;
    
    // Sentence structure
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const avgSentenceLength = sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / Math.max(sentences.length, 1);
    
    if (avgSentenceLength >= 10 && avgSentenceLength <= 25) {
      score += 15; // Good sentence variety
    } else if (avgSentenceLength > 25) {
      score += 5; // May be too complex
    }

    // Clarity indicators
    const clarityIndicators = [
      /\b(first|second|third|next|finally)\b/i, // Structured list
      /\b(I|I'll|I would)\b/i, // First person active voice
      /\b(in summary|to conclude|in brief)\b/i, // Summary statements
    ];

    const clarityCount = clarityIndicators.filter(p => p.test(content)).length;
    score += Math.min(clarityCount * 5, 15);

    // Filler words (negative)
    const fillerWords = /\b(um|uh|like|you know|sort of|kind of|basically|actually|literally)\b/gi;
    const fillerCount = (content.match(fillerWords) || []).length;
    score -= Math.min(fillerCount * 3, 15);

    // Repetition detection
    const words = content.toLowerCase().split(/\s+/);
    const wordFreq = new Map<string, number>();
    words.forEach(word => {
      if (word.length > 4) {
        wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
      }
    });

    const maxRepeat = Math.max(...wordFreq.values(), 0);
    if (maxRepeat > 5) {
      score -= 10; // Too repetitive
    }

    return Math.min(Math.max(score, 0), 100);
  }

  private calculateCulturalFitScore(answer: Answer): number {
    const { content, question_type } = answer;
    let score = 50;

    if (question_type !== 'behavioral') {
      return score; // Only score behavioral questions for cultural fit
    }

    // Ownership indicators
    const ownershipIndicators = [
      /\b(I led|I owned|I drove|I initiated|I proposed)\b/i,
      /\b(responsibility|accountable|ownership)\b/i,
      /\b(decision|made a choice|took action)\b/i,
    ];

    const ownershipCount = ownershipIndicators.filter(p => p.test(content)).length;
    score += Math.min(ownershipCount * 8, 20);

    // Bias for action indicators
    const actionIndicators = [
      /\b(moved quickly|took initiative|didn't wait|proactively|immediately)\b/i,
      /\b(experiment|tested|tried|validated)\b/i,
      /\b(failed|learned|iterated|improved)\b/i,
    ];

    const actionCount = actionIndicators.filter(p => p.test(content)).length;
    score += Math.min(actionCount * 8, 20);

    // Customer obsession indicators
    const customerIndicators = [
      /\b(user|customer|client|stakeholder)\b/i,
      /\b(feedback|feedback|requirements|needs)\b/i,
      /\b(solved|helped|enabled|supported)\b/i,
    ];

    const customerCount = customerIndicators.filter(p => p.test(content)).length;
    score += Math.min(customerCount * 5, 10);

    return Math.min(Math.max(score, 0), 100);
  }

  private calculateConfidenceScore(answer: Answer): number {
    const { content } = answer;
    let score = 60; // Start higher for confidence

    // Hedge words (negative indicator)
    const hedgeWords = /\b(maybe|perhaps|possibly|I think|I feel|I believe|not sure|might|could be)\b/gi;
    const hedgeCount = (content.match(hedgeWords) || []).length;
    score -= Math.min(hedgeCount * 5, 20);

    // Uncertainty indicators
    const uncertaintyPatterns = [
      /\b(kind of|sort of)\b/i,
      /\b(um|uh)\b/,
      /\b(\.\.\.)\b/,
    ];

    const uncertaintyCount = uncertaintyPatterns.filter(p => p.test(content)).length;
    score -= Math.min(uncertaintyCount * 3, 15);

    // Confidence indicators
    const confidenceIndicators = [
      /\b(I know|I'm sure|certainly|definitely|absolutely)\b/i,
      /\b(because|therefore|clearly|obviously)\b/i,
      /\b(proved|demonstrated|measured|validated)\b/i,
    ];

    const confidenceCount = confidenceIndicators.filter(p => p.test(content)).length;
    score += Math.min(confidenceCount * 5, 15);

    // Answer completeness
    const hasConclusion = /\b(in conclusion|to summarize|in short)\b/i.test(content);
    if (hasConclusion) {
      score += 5;
    }

    return Math.min(Math.max(score, 0), 100);
  }

  private detectTechnicalKeywords(text: string): string[] {
    const keywords: string[] = [];
    const patterns = [
      /\b(python|java|javascript|typescript|go|rust|c\+\+|ruby|php|swift|kotlin|scala|r)\b/gi,
      /\b(react|angular|vue|next\.js|express|nestjs|django|flask|fastapi|spring)\b/gi,
      /\b(postgresql|mysql|mongodb|redis|elasticsearch|aws|azure|gcp|kubernetes|docker)\b/gi,
      /\b(api|rest|graphql|microservice|algorithm|datastructure|cache|queue)\b/gi,
    ];

    patterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        keywords.push(...matches.map(m => m.toLowerCase()));
      }
    });

    return [...new Set(keywords)];
  }

  private flattenSkills(skills: Skills): string[] {
    return [
      ...skills.languages,
      ...skills.frameworks,
      ...skills.libraries,
      ...skills.databases,
      ...skills.cloud,
      ...skills.ml_ai,
      ...skills.system_design,
      ...skills.devops,
      ...skills.tools
    ];
  }

  private getRelevantSkills(questionType: string, allSkills: string[]): string[] {
    const skillMapping: Record<string, string[]> = {
      dsa: ['algorithm', 'data structure', 'complexity', 'big o', 'leetcode'],
      system_design: ['architecture', 'scalability', 'microservice', 'api', 'database'],
      behavioral: ['leadership', 'teamwork', 'communication', 'problem solving'],
    };

    const relevant = skillMapping[questionType] || [];
    return allSkills.filter(skill => 
      relevant.some(r => skill.toLowerCase().includes(r))
    );
  }

  aggregateScores(scores: Array<{ technical: number; communication: number; cultural_fit: number; confidence: number; overall: number }>): InterviewScores {
    if (scores.length === 0) {
      return this.getEmptyScores();
    }

    const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;

    // Calculate averages
    const technicalScores = scores.map(s => s.technical);
    const communicationScores = scores.map(s => s.communication);
    const cultural_fit_scores = scores.map(s => s.cultural_fit);
    const confidenceScores = scores.map(s => s.confidence);
    const overallScores = scores.map(s => s.overall);

    return {
      overall: Math.round(avg(overallScores)),
      technical: this.calculateDetailedScores(technicalScores),
      communication: this.calculateCommunicationDetailed(communicationScores),
      cultural_fit: this.calculateCulturalDetailed(cultural_fit_scores),
      confidence: this.calculateConfidenceDetailed(confidenceScores),
      breakdown: {
        by_phase: {} as Record<InterviewPhase, number>,
        by_skill: {},
        trends: this.calculateTrends(scores.map(s => s.overall)),
      }
    };
  }

  private calculateDetailedScores(scores: number[]): TechnicalScore {
    return {
      overall: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      dsa: this.interpolateScore(scores, 0.25),
      system_design: this.interpolateScore(scores, 0.30),
      domain_knowledge: this.interpolateScore(scores, 0.25),
      problem_solving: this.interpolateScore(scores, 0.20),
    };
  }

  private calculateCommunicationDetailed(scores: number[]): CommunicationScore {
    return {
      overall: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      clarity: this.interpolateScore(scores, 0.30),
      structure: this.interpolateScore(scores, 0.25),
      active_listening: this.interpolateScore(scores, 0.20),
      articulation: this.interpolateScore(scores, 0.25),
    };
  }

  private calculateCulturalDetailed(scores: number[]): CulturalFitScore {
    return {
      overall: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      ownership: this.interpolateScore(scores, 0.30),
      bias_for_action: this.interpolateScore(scores, 0.25),
      customer_obsession: this.interpolateScore(scores, 0.20),
      learning_agility: this.interpolateScore(scores, 0.25),
    };
  }

  private calculateConfidenceDetailed(scores: number[]): ConfidenceScore {
    return {
      overall: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      consistency: this.interpolateScore(scores, 0.35),
      authenticity: this.interpolateScore(scores, 0.35),
      self_awareness: this.interpolateScore(scores, 0.30),
    };
  }

  private interpolateScore(scores: number[], weight: number): number {
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * weight * 2);
  }

  private calculateTrends(scores: number[]): ScoreTrend[] {
    if (scores.length < 2) return [];

    const trends: ScoreTrend[] = [];
    for (let i = 1; i < scores.length; i++) {
      const delta = scores[i] - scores[i - 1];
      let direction: 'improving' | 'stable' | 'declining' = 'stable';
      
      if (delta > 5) direction = 'improving';
      else if (delta < -5) direction = 'declining';

      trends.push({
        phase: `answer_${i}` as InterviewPhase,
        direction,
        delta
      });
    }

    return trends;
  }

  private getEmptyScores(): InterviewScores {
    return {
      overall: 0,
      technical: { overall: 0, dsa: 0, system_design: 0, domain_knowledge: 0, problem_solving: 0 },
      communication: { overall: 0, clarity: 0, structure: 0, active_listening: 0, articulation: 0 },
      cultural_fit: { overall: 0, ownership: 0, bias_for_action: 0, customer_obsession: 0, learning_agility: 0 },
      confidence: { overall: 0, consistency: 0, authenticity: 0, self_awareness: 0 },
      breakdown: { by_phase: {} as Record<InterviewPhase, number>, by_skill: {}, trends: [] }
    };
  }

  generateVerdict(scores: InterviewScores): 'HIRE' | 'LEAN_HIRE' | 'LEAN_NO_HIRE' | 'NO_HIRE' {
    const { overall, technical, communication } = scores;
    
    const technicalThreshold = 70;
    const communicationThreshold = 65;
    const overallThreshold = 72;

    if (overall >= overallThreshold && 
        technical.overall >= technicalThreshold && 
        communication.overall >= communicationThreshold) {
      return 'HIRE';
    }
    
    if (overall >= 60 && technical.overall >= 55) {
      return 'LEAN_HIRE';
    }
    
    if (overall >= 45 || technical.overall >= 40) {
      return 'LEAN_NO_HIRE';
    }
    
    return 'NO_HIRE';
  }
}

export const scoringEngine = new ScoringEngine();
export default ScoringEngine;
