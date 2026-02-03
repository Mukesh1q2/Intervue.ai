// ==========================================
// INTERVUE AI - Resume Parsing Service
// ==========================================

import { ResumeData, Profile, Skills, Experience, Project, Education, ConfidenceSignal } from '@/lib/types';

interface ParsedResume {
  profile: Partial<Profile>;
  skills: Partial<Skills>;
  experience: Partial<Experience>[];
  projects: Partial<Project>[];
  education: Partial<Education>[];
  rawText: string;
}

interface ParseOptions {
  extractSkills?: boolean;
  extractConfidence?: boolean;
  normalizeDates?: boolean;
}

class ResumeParser {
  // Enhanced skill keywords for extraction (Phase 1 Improvement)
  private skillPatterns: Record<string, RegExp[]> = {
    languages: [
      /\b(python|java|javascript|typescript|go|golang|rust|c\+\+|c#|csharp|ruby|php|swift|kotlin|scala|r|matlab|perl|haskell|elixir|clojure|dart|lua|objective-c|assembly|sql|bash|shell|powershell)\b/gi
    ],
    frameworks: [
      /\b(react|react\.js|reactjs|next\.js|nextjs|vue|vue\.js|vuejs|angular|svelte|ember|backbone|django|flask|fastapi|spring|spring boot|springboot|express|express\.js|nestjs|nest\.js|rails|ruby on rails|laravel|symfony|asp\.net|dotnet|\.net core|gin|echo|fiber|phoenix|gatsby|nuxt|remix)\b/gi
    ],
    libraries: [
      /\b(tensorflow|pytorch|keras|scikit-learn|sklearn|numpy|pandas|scipy|matplotlib|seaborn|plotly|opencv|pillow|nltk|spacy|huggingface|transformers|langchain|redux|mobx|rxjs|lodash|moment|dayjs|axios|fetch|jquery|three\.js|d3\.js|chart\.js)\b/gi
    ],
    databases: [
      /\b(postgresql|postgres|mysql|mariadb|mongodb|mongo|redis|memcached|elasticsearch|elastic|cassandra|couchdb|neo4j|oracle|sql server|mssql|sqlite|dynamodb|firestore|firebase|supabase|planetscale|cockroachdb|timescaledb|influxdb)\b/gi
    ],
    cloud: [
      /\b(aws|amazon web services|azure|microsoft azure|gcp|google cloud|google cloud platform|heroku|vercel|netlify|digitalocean|linode|cloudflare|alibaba cloud|oracle cloud|ibm cloud)\b/gi
    ],
    devops: [
      /\b(docker|kubernetes|k8s|terraform|ansible|puppet|chef|jenkins|circleci|github actions|gitlab ci|travis|argo|helm|istio|prometheus|grafana|datadog|newrelic|splunk|elk|logstash|kibana|nginx|apache|caddy|haproxy|traefik)\b/gi
    ],
    ml_ai: [
      /\b(machine learning|deep learning|neural network|nlp|natural language processing|computer vision|reinforcement learning|gpt|llm|large language model|bert|transformer|cnn|rnn|lstm|gan|automl|mlops|feature engineering|model training|inference|fine-tuning|rag|embeddings|vector database|pinecone|weaviate|chromadb)\b/gi
    ],
    system_design: [
      /\b(microservices|monolith|serverless|event-driven|message queue|rabbitmq|kafka|sqs|sns|pub\/sub|rest|restful|graphql|grpc|websocket|api gateway|load balancer|cdn|caching|sharding|replication|cap theorem|distributed systems|high availability|fault tolerance|scalability)\b/gi
    ],
    tools: [
      /\b(git|github|gitlab|bitbucket|jira|confluence|notion|slack|trello|asana|figma|sketch|adobe xd|postman|insomnia|swagger|openapi|vscode|vs code|intellij|pycharm|webstorm|vim|neovim|emacs|linux|ubuntu|macos|windows|wsl)\b/gi
    ]
  };

  // Achievement patterns
  private achievementPatterns = [
    /(increased?|decreased?|improved?|reduced?|optimized?|enhanced?|boosted?|scaled?)\s+(\w+\s+){0,3}(\d+(?:\.\d+)?(?:\%|k|m|b|thousand|million|billion))?/gi,
    /(managed?|led?|directed?|coordinated?|spearheaded?|owned?)\s+(\w+\s+){0,5}(team|project|initiative|migration|development)/gi,
    /(implemented?|developed?|built?|created?|designed?|architected?)\s+(\w+\s+){0,5}(system|application|api|service|platform|feature|microservice)/gi,
    /(achieved?|delivered?|completed?|executed?|finished?)\s+(\w+\s+){0,3}(target|goal|objective|milestone|deadline)/gi
  ];

  // Confidence indicators
  private weakIndicators = [
    /\bfamiliar\b/i,
    /\bexposed to\b/i,
    /\bsome experience\b/i,
    /\bbasic\b/i,
    /\bworking knowledge\b/i,
    /\bunderstand\b/i,
    /\bknow\b/i
  ];

  private strongIndicators = [
    /\bexpert\b/i,
    /\bspecialist\b/i,
    /\barchitect\b/i,
    /\blead\b/i,
    /\bsenior\b/i,
    /\bproduction\b/i,
    /\bscaled\b/i,
    /\boptimized\b/i
  ];

  async parse(text: string, options: ParseOptions = {}): Promise<ParsedResume> {
    const { extractSkills = true, extractConfidence = true } = options;

    const parsed: ParsedResume = {
      profile: {},
      skills: { languages: [], frameworks: [], libraries: [], databases: [], cloud: [], ml_ai: [], system_design: [], devops: [], tools: [] },
      experience: [],
      projects: [],
      education: [],
      rawText: text
    };

    // Extract different sections
    parsed.profile = this.extractProfile(text);
    parsed.education = this.extractEducation(text);

    if (extractSkills) {
      parsed.skills = this.extractSkills(text);
    }

    parsed.experience = this.extractExperience(text);
    parsed.projects = this.extractProjects(text);

    return parsed;
  }

  private extractProfile(text: string): Partial<Profile> {
    const profile: Partial<Profile> = {};

    // Extract email first (most reliable)
    const emailMatch = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
    if (emailMatch) {
      profile.email = emailMatch[0];
    }

    // Try multiple name extraction strategies
    let name: string | null = null;

    // Strategy 1: Name right before email
    if (emailMatch) {
      const beforeEmail = text.substring(0, emailMatch.index || 0);
      const nameBeforeEmail = beforeEmail.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)\s*$/);
      if (nameBeforeEmail) {
        name = nameBeforeEmail[1].trim();
      }
    }

    // Strategy 2: Look for name patterns
    if (!name) {
      const namedPatterns = [
        /(?:name|resume\s*(?:of|:))\s*[:\-]?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
        /^([A-Z][a-z]+\s+(?:[A-Z]\.\s+)?[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/m
      ];
      for (const pattern of namedPatterns) {
        const match = text.match(pattern);
        if (match && match[1].length < 40) {
          name = match[1].trim();
          break;
        }
      }
    }

    // Strategy 3: First line analysis
    if (!name) {
      const lines = text.split('\n').slice(0, 5);
      for (const line of lines) {
        const cleanLine = line.trim();
        if (/resume|engineer|developer|experience|contact|phone|email/i.test(cleanLine)) continue;
        const nameMatch = cleanLine.match(/^([A-Z][a-z]+(?:\s+[A-Z]\.?\s*)?[A-Z][a-z]+)(?:\s|$)/);
        if (nameMatch && nameMatch[1].length >= 3 && nameMatch[1].length <= 35) {
          name = nameMatch[1].trim();
          break;
        }
      }
    }

    // Strategy 4: Email-based name inference (john.doe@gmail.com -> John Doe)
    if (!name && emailMatch) {
      const emailPrefix = emailMatch[0].split('@')[0];
      const emailNameMatch = emailPrefix.match(/^([a-z]+)[._-]?([a-z]+)?$/i);
      if (emailNameMatch) {
        const firstName = emailNameMatch[1].charAt(0).toUpperCase() + emailNameMatch[1].slice(1).toLowerCase();
        const lastName = emailNameMatch[2] ? emailNameMatch[2].charAt(0).toUpperCase() + emailNameMatch[2].slice(1).toLowerCase() : '';
        if (firstName && lastName && lastName.length > 1) {
          name = `${firstName} ${lastName}`;
        }
      }
    }

    // Strategy 5: ALL CAPS name (common in formal resumes)
    if (!name) {
      const allCapsName = text.match(/^([A-Z]{2,}\s+[A-Z]{2,}(?:\s+[A-Z]{2,})?)\s*$/m);
      if (allCapsName && allCapsName[1].length < 40) {
        name = allCapsName[1].split(' ').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
      }
    }

    if (name) profile.name = name;

    // Extract phone
    const phoneMatch = text.match(/(\+?1?[-.\s]?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4})/);
    if (phoneMatch) profile.phone = phoneMatch[0];

    // Extract LinkedIn
    const linkedinMatch = text.match(/linkedin\.com\/in\/([\w-]+)/i);
    if (linkedinMatch) profile.linkedin = `https://linkedin.com/in/${linkedinMatch[1]}`;

    // Extract GitHub
    const githubMatch = text.match(/github\.com\/([\w-]+)/i);
    if (githubMatch) profile.github = `https://github.com/${githubMatch[1]}`;

    // Enhanced title/role extraction (Phase 1)
    const titlePatterns = [
      /(senior|lead|principal|staff|junior|associate|mid[- ]?level|entry[- ]?level)?\s*(software|frontend|backend|fullstack|full[- ]?stack|mobile|ios|android|web|data|ml|ai|machine learning|devops|cloud|platform|site reliability|sre|qa|test|security)?\s*(engineer|developer|architect|manager|scientist|analyst|designer|consultant|specialist)/gi,
      /\b(tech lead|team lead|engineering manager|product manager|project manager|scrum master)\b/gi,
      /\b(cto|ceo|vp|director|head)\s+(?:of\s+)?(engineering|technology|product|development)/gi
    ];

    for (const pattern of titlePatterns) {
      const titleMatch = text.match(pattern);
      if (titleMatch) {
        profile.title = titleMatch[0].trim().replace(/\s+/g, ' ');
        break;
      }
    }

    // Extract location (City, State/Country)
    const locationPatterns = [
      /(?:location|address|based in|located in)[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?,\s*[A-Z]{2,})/i,
      /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?,\s*(?:CA|NY|TX|WA|MA|IL|GA|FL|PA|OH|NC|MI|NJ|VA|AZ|CO|MD|MN|WI|OR|CT|NV|Remote))\b/,
      /\b([A-Z][a-z]+,\s*(?:USA|UK|India|Canada|Australia|Germany|Singapore|Remote))\b/i
    ];

    for (const pattern of locationPatterns) {
      const locationMatch = text.match(pattern);
      if (locationMatch) {
        profile.location = locationMatch[1] || locationMatch[0];
        break;
      }
    }

    // Extract summary from resume text
    const summaryMatch = text.match(/(?:summary|objective|about|profile)[:\s]*\n?([\s\S]{50,400}?)(?=\n(?:experience|education|skills|projects|work|employment)|$)/i);
    if (summaryMatch) {
      profile.summary = summaryMatch[1].trim().replace(/\n+/g, ' ').slice(0, 500);
    }

    return profile;
  }


  private extractSkills(text: string): Partial<Skills> {
    const skills: Partial<Skills> = {
      languages: [],
      frameworks: [],
      libraries: [],
      databases: [],
      cloud: [],
      ml_ai: [],
      system_design: [],
      devops: [],
      tools: []
    };

    for (const [category, patterns] of Object.entries(this.skillPatterns)) {
      const foundSkills = new Set<string>();

      for (const pattern of patterns) {
        const matches = text.match(pattern);
        if (matches) {
          matches.forEach(match => {
            foundSkills.add(match.charAt(0).toUpperCase() + match.slice(1).toLowerCase());
          });
        }
      }

      (skills as Record<string, string[]>)[category] = Array.from(foundSkills);
    }

    return skills;
  }

  private extractExperience(text: string): Partial<Experience>[] {
    const experiences: Partial<Experience>[] = [];

    // Look for experience section
    const expSection = text.match(/experience\s*[:\-]?\s*([\s\S]*?)(?=(projects?|education|skills|$))/i);
    if (!expSection) return experiences;

    const expText = expSection[1];

    // Split by company/role patterns using a simpler approach
    const entries = expText.split(/(?=\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{4}|(?<=;)\s*|(?<=\n)\s*)/);

    for (const entry of entries) {
      if (entry.trim().length < 50) continue;

      const experience: Partial<Experience> = {
        achievements: [],
        tech_stack: []
      };

      // Extract company
      const companyMatch = entry.match(/^([A-Z][A-Za-z\s&]+(?:Inc|LLC|Corp|Ltd|Company)?)/m);
      if (companyMatch) {
        experience.company = companyMatch[1].trim();
      }

      // Extract role
      const roleMatch = entry.match(/(senior|lead|principal|staff|junior)?\s*(software|frontend|backend|fullstack|full-stack|mobile|data|ml|devops)?\s*(engineer|developer|architect|manager)/i);
      if (roleMatch) {
        experience.role = roleMatch[0].trim();
      }

      // Extract dates
      const dateMatch = entry.match(/((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{4})\s*[-–—to]+\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*(?:\d{4}|present|current))/i);
      if (dateMatch) {
        experience.start_date = this.normalizeDate(dateMatch[1]);
        experience.end_date = dateMatch[2].toLowerCase().replace('present', 'Present').replace('current', 'Present');
        experience.current = /present|current/i.test(experience.end_date);
      }

      // Extract achievements
      const bulletPoints = entry.match(/(?:[-•*•]|\b(?:achieved|managed|led|implemented|developed|built|created|designed|optimized|scaled|improved)\b)[\s\S]{10,100}?(?=[-•*•]|$)/gi);
      if (bulletPoints) {
        experience.achievements = bulletPoints
          .map(p => p.replace(/^[-•*•]\s*/, '').trim())
          .filter(a => a.length > 10);
      }

      // Extract tech stack
      const techStack = this.extractSkills(entry);
      experience.tech_stack = [
        ...(techStack.languages || []),
        ...(techStack.frameworks || []),
        ...(techStack.databases || []),
        ...(techStack.cloud || [])
      ].slice(0, 10);

      if (experience.company && experience.role) {
        experiences.push(experience);
      }
    }

    return experiences;
  }

  private extractProjects(text: string): Partial<Project>[] {
    const projects: Partial<Project>[] = [];

    // Look for projects section
    const projSection = text.match(/projects?\s*[:\-]?\s*([\s\S]*?)(?=(experience|education|skills|$))/i);
    if (!projSection) return projects;

    const projText = projSection[1];
    const entries = projText.split(/(?=\b[A-Z][a-z]+\s*:)/);

    for (const entry of entries) {
      if (entry.trim().length < 30) continue;

      const project: Partial<Project> = {
        key_features: [],
        tech_stack: []
      };

      // Extract project name
      const nameMatch = entry.match(/^([A-Z][A-Za-z\s]+)(?=:)/m);
      if (nameMatch) {
        project.name = nameMatch[1].trim();
      }

      // Extract description
      const descMatch = entry.match(/:?\s*([A-Z][^.!?]+[.!?])/);
      if (descMatch) {
        project.description = descMatch[1].trim();
      }

      // Extract tech stack
      const techStack = this.extractSkills(entry);
      project.tech_stack = [
        ...(techStack.languages || []),
        ...(techStack.frameworks || []),
        ...(techStack.libraries || [])
      ].slice(0, 6);

      // Extract key features
      const features = entry.match(/(?:features?|key features?|highlights?)[:\s]+([\s\S]+?)(?=(?:tech|technology|stack|github|$))/i);
      if (features) {
        const featureList = features[1].split(/[,;]/);
        project.key_features = featureList
          .map(f => f.trim())
          .filter(f => f.length > 3 && f.length < 50);
      }

      if (project.name) {
        projects.push(project);
      }
    }

    return projects;
  }

  private extractEducation(text: string): Partial<Education>[] {
    const education: Partial<Education>[] = [];

    const eduSection = text.match(/education\s*[:\-]?\s*([\s\S]*?)(?=(experience|projects|skills|$))/i);
    if (!eduSection) return education;

    const eduText = eduSection[1];

    // Extract universities
    const universities = eduText.match(/(?:university|college|institute|school)\s+of\s+[A-Z][a-z]+|[A-Z][A-Za-z\s]+\s+(?:University|College|Institute)/g);

    if (universities) {
      for (const uni of universities) {
        const edu: Partial<Education> = { institution: uni.trim() };

        // Extract degree
        const degreeMatch = uni.match(/((?:M\.?S\.?|B\.?S\.?|Ph\.?D\.?|M\.?B\.?A\.?|B\.?A\.?)\.?\s*(?:in|of)?\s*[A-Za-z\s]+)/);
        if (degreeMatch) {
          edu.degree = degreeMatch[1].trim();
        }

        // Extract field
        const fieldMatch = uni.match(/(?:in|of)\s+(Computer Science|Engineering|Business|Mathematics|Physics|Data Science|Software Engineering)/i);
        if (fieldMatch) {
          edu.field = fieldMatch[1];
        }

        // Extract dates
        const dateMatch = uni.match(/(\d{4})\s*[-–—to]+\s*(\d{4}|present|current)/i);
        if (dateMatch) {
          edu.start_date = dateMatch[1];
          edu.end_date = dateMatch[2].toLowerCase();
        }

        education.push(edu);
      }
    }

    return education;
  }

  private normalizeDate(dateStr: string): string {
    const months: Record<string, string> = {
      'jan': '01', 'january': '01',
      'feb': '02', 'february': '02',
      'mar': '03', 'march': '03',
      'apr': '04', 'april': '04',
      'may': '05',
      'jun': '06', 'june': '06',
      'jul': '07', 'july': '07',
      'aug': '08', 'august': '08',
      'sep': '09', 'september': '09',
      'oct': '10', 'october': '10',
      'nov': '11', 'november': '11',
      'dec': '12', 'december': '12'
    };

    const match = dateStr.match(/([a-z]+)\.?\s*(\d{4})/i);
    if (match) {
      const month = months[match[1].toLowerCase()] || '01';
      return `${match[2]}-${month}`;
    }
    return dateStr;
  }

  // NOTE: generateConfidenceMap implementation moved to line 706 (comprehensive version)

  private analyzeConfidence(text: string): ConfidenceSignal {
    const hasStrongIndicator = this.strongIndicators.some(p => p.test(text));
    const hasWeakIndicator = this.weakIndicators.some(p => p.test(text));

    // Check for quantifiable metrics
    const hasMetrics = /\d+(?:\.\d+)?(?:%|k|m|b|thousand|million|billion|percent)/i.test(text);

    // Check for specificity
    const hasSpecificTechnologies = /\b(aws|azure|gcp|kubernetes|docker|postgres|mongodb|redis|react|node\.?js)\b/i.test(text);

    if (hasStrongIndicator && hasMetrics && hasSpecificTechnologies) {
      return {
        level: 'strong',
        reason: 'Contains specific metrics, technologies, and strong action verbs'
      };
    }

    if (hasWeakIndicator || (!hasMetrics && !hasSpecificTechnologies)) {
      return {
        level: 'weak',
        reason: 'Lacks specific details or uses hedging language',
        suggestion: 'Add specific metrics, technologies, and quantifiable outcomes'
      };
    }

    if (hasMetrics || hasSpecificTechnologies) {
      return {
        level: 'moderate',
        reason: 'Has some specific details but could be more comprehensive'
      };
    }

    return {
      level: 'vague',
      reason: 'Statement is too general without specific context',
      suggestion: 'Provide specific examples, metrics, or technologies used'
    };
  }

  // Generate gap signals based on claimed role vs actual evidence
  generateGapSignals(resume: ParsedResume): string[] {
    const gaps: string[] = [];
    const rawText = resume.rawText.toLowerCase();
    const title = resume.profile?.title?.toLowerCase() || '';

    // Common requirements for different roles
    const roleRequirements: Record<string, string[]> = {
      'frontend': ['react', 'javascript', 'css', 'html', 'typescript'],
      'backend': ['api', 'database', 'server', 'rest', 'sql'],
      'fullstack': ['frontend', 'backend', 'api', 'database', 'react'],
      'devops': ['kubernetes', 'docker', 'ci/cd', 'terraform', 'aws'],
      'data': ['python', 'sql', 'pandas', 'analytics', 'visualization'],
      'ml': ['python', 'tensorflow', 'pytorch', 'model', 'training'],
      'senior': ['led', 'mentored', 'architected', 'team', 'design'],
      'lead': ['managed', 'team', 'stakeholder', 'roadmap', 'strategy']
    };

    // Check each applicable role requirement
    for (const [role, requirements] of Object.entries(roleRequirements)) {
      if (title.includes(role)) {
        for (const req of requirements) {
          if (!rawText.includes(req)) {
            gaps.push(`Consider adding experience with: ${req}`);
          }
        }
      }
    }

    // Generic gaps
    if (!/\d+\s*%/.test(rawText)) {
      gaps.push('Add more specific achievements with metrics to strengthen your resume');
    }
    if (!/team|collaboration|cross-functional/i.test(rawText)) {
      gaps.push('Highlight team collaboration and cross-functional work experience');
    }

    return [...new Set(gaps)].slice(0, 5);
  }

  /**
   * Phase 3: Generate comprehensive confidence map for all parsed fields
   * Returns field-level confidence indicators for the UI
   */
  generateConfidenceMap(resume: ParsedResume): Record<string, ConfidenceSignal> {
    const map: Record<string, ConfidenceSignal> = {};
    const rawText = resume.rawText || '';

    // === Profile Fields ===

    // Name confidence
    if (resume.profile.name) {
      const nameParts = resume.profile.name.split(' ').filter(p => p.length > 1);
      if (nameParts.length >= 2) {
        map['profile.name'] = { level: 'strong', reason: 'Full name detected' };
      } else if (nameParts.length === 1) {
        map['profile.name'] = { level: 'moderate', reason: 'Only first name detected', suggestion: 'Add your last name' };
      } else {
        map['profile.name'] = { level: 'vague', reason: 'Name could not be reliably extracted', suggestion: 'Please enter your full name' };
      }
    } else {
      map['profile.name'] = { level: 'vague', reason: 'Name not detected', suggestion: 'Enter your full name' };
    }

    // Email confidence
    if (resume.profile.email) {
      const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$/;
      if (emailRegex.test(resume.profile.email)) {
        map['profile.email'] = { level: 'strong', reason: 'Valid email format detected' };
      } else {
        map['profile.email'] = { level: 'weak', reason: 'Email format may be invalid', suggestion: 'Verify email address' };
      }
    } else {
      map['profile.email'] = { level: 'vague', reason: 'Email not found', suggestion: 'Add a professional email address' };
    }

    // Phone confidence
    if (resume.profile.phone) {
      const phoneDigits = resume.profile.phone.replace(/\D/g, '');
      if (phoneDigits.length >= 10) {
        map['profile.phone'] = { level: 'strong', reason: 'Phone number detected' };
      } else {
        map['profile.phone'] = { level: 'moderate', reason: 'Phone number may be incomplete', suggestion: 'Verify phone number' };
      }
    } else {
      map['profile.phone'] = { level: 'weak', reason: 'Phone not detected', suggestion: 'Consider adding a contact number' };
    }

    // Title confidence
    if (resume.profile.title) {
      const titleKeywords = /engineer|developer|manager|analyst|designer|lead|architect|specialist|consultant|director|scientist/i;
      if (titleKeywords.test(resume.profile.title)) {
        map['profile.title'] = { level: 'strong', reason: 'Professional title detected' };
      } else {
        map['profile.title'] = { level: 'moderate', reason: 'Title extracted but may need verification' };
      }
    } else {
      map['profile.title'] = { level: 'vague', reason: 'Job title not detected', suggestion: 'Add your current or target role' };
    }

    // Summary confidence
    if (resume.profile.summary) {
      const wordCount = resume.profile.summary.split(/\s+/).length;
      if (wordCount >= 30) {
        map['profile.summary'] = { level: 'strong', reason: 'Professional summary detected' };
      } else if (wordCount >= 10) {
        map['profile.summary'] = { level: 'moderate', reason: 'Summary is brief', suggestion: 'Consider expanding your summary' };
      } else {
        map['profile.summary'] = { level: 'weak', reason: 'Summary is too short', suggestion: 'Add 2-3 sentences about your expertise' };
      }
    } else {
      map['profile.summary'] = { level: 'weak', reason: 'No summary detected', suggestion: 'Add a professional summary' };
    }

    // === Skills Confidence ===
    const allSkills = [
      ...(resume.skills?.languages || []),
      ...(resume.skills?.frameworks || []),
      ...(resume.skills?.databases || []),
      ...(resume.skills?.cloud || []),
      ...(resume.skills?.tools || [])
    ];

    if (allSkills.length >= 10) {
      map['skills'] = { level: 'strong', reason: `${allSkills.length} skills detected` };
    } else if (allSkills.length >= 5) {
      map['skills'] = { level: 'moderate', reason: `${allSkills.length} skills detected`, suggestion: 'Consider adding more technical skills' };
    } else if (allSkills.length > 0) {
      map['skills'] = { level: 'weak', reason: `Only ${allSkills.length} skills detected`, suggestion: 'Add your programming languages, frameworks, and tools' };
    } else {
      map['skills'] = { level: 'vague', reason: 'No skills detected', suggestion: 'List your technical skills by category' };
    }

    // === Experience Confidence ===
    const experiences = resume.experience || [];
    if (experiences.length >= 2) {
      map['experience'] = { level: 'strong', reason: `${experiences.length} work experiences found` };
    } else if (experiences.length === 1) {
      map['experience'] = { level: 'moderate', reason: '1 work experience found' };
    } else {
      map['experience'] = { level: 'weak', reason: 'No work experience detected', suggestion: 'Add your work history' };
    }

    // Analyze each experience entry
    experiences.forEach((exp, idx) => {
      const hasCompany = !!exp.company && exp.company.length > 2;
      const hasRole = !!exp.role && exp.role.length > 2;
      const hasDates = !!exp.start_date;
      const hasAchievements = (exp.achievements?.length || 0) > 0;

      if (hasCompany && hasRole && hasDates && hasAchievements) {
        map[`experience.${idx}`] = { level: 'strong', reason: 'Complete experience entry' };
      } else if (hasCompany && hasRole) {
        const missing = [];
        if (!hasDates) missing.push('dates');
        if (!hasAchievements) missing.push('achievements');
        map[`experience.${idx}`] = {
          level: 'moderate',
          reason: `Missing: ${missing.join(', ')}`,
          suggestion: `Add ${missing.join(' and ')} for this role`
        };
      } else {
        map[`experience.${idx}`] = { level: 'weak', reason: 'Incomplete experience entry', suggestion: 'Add company, role, and achievements' };
      }
    });

    // === Projects Confidence ===
    const projects = resume.projects || [];
    if (projects.length >= 2) {
      map['projects'] = { level: 'strong', reason: `${projects.length} projects found` };
    } else if (projects.length === 1) {
      map['projects'] = { level: 'moderate', reason: '1 project found', suggestion: 'Consider adding more projects' };
    } else {
      map['projects'] = { level: 'weak', reason: 'No projects detected', suggestion: 'Add personal or work projects' };
    }

    // === Education Confidence ===
    const education = resume.education || [];
    if (education.length >= 1) {
      const hasCompleteDegree = education.some(e => e.institution && e.degree);
      map['education'] = hasCompleteDegree
        ? { level: 'strong', reason: 'Education details found' }
        : { level: 'moderate', reason: 'Partial education info', suggestion: 'Add institution and degree' };
    } else {
      map['education'] = { level: 'weak', reason: 'No education detected', suggestion: 'Add your educational background' };
    }

    // === Overall Statistics ===
    const levels = Object.values(map);
    const strong = levels.filter(s => s.level === 'strong').length;
    const moderate = levels.filter(s => s.level === 'moderate').length;
    const weak = levels.filter(s => s.level === 'weak').length;
    const vague = levels.filter(s => s.level === 'vague').length;
    const total = levels.length;
    const overall = Math.round(((strong * 100 + moderate * 70 + weak * 40 + vague * 10) / total));

    map['__stats__'] = {
      level: overall >= 70 ? 'strong' : overall >= 50 ? 'moderate' : 'weak',
      reason: JSON.stringify({ strong, moderate, weak, vague, overall })
    };

    return map;
  }

}

export const resumeParser = new ResumeParser();
export default ResumeParser;
