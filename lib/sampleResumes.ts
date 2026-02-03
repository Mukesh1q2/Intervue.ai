// Sample Resume Data for Template Preview
// These are used by TemplateSelector to show realistic previews

import { ResumeData } from './types';

// Sample 1: Mayank Varshney - Gen AI Developer
export const SAMPLE_RESUME_1: ResumeData = {
    profile: {
        name: 'Mayank Varshney',
        email: 'varsh.mayank02@gmail.com',
        phone: '+49 151 6365 3956',
        location: 'Germany | Open to Relocation',
        title: 'Gen AI Developer / Applied AI Architect',
        summary: 'Senior Generative AI Developer with 11+ years of engineering experience and 5+ years in AI/ML, specializing in LLM-powered systems, multimodal AI, AI orchestration, and production-grade GenAI applications. Proven ability to design resume-grounded AI interview systems, intelligent agents, voice-based AI interfaces, and scalable AI SaaS platforms.',
        linkedin: 'linkedin.com/in/varsh-mayank',
        github: 'github.com/mayank-varshney',
        photoUrl: '/samples/profile-mayank.jpg'
    },
    skills: {
        languages: ['Python (Advanced)', 'TypeScript', 'C#/.NET', 'SQL', 'Julia'],
        frameworks: ['FastAPI', 'Next.js', 'React', 'Flask', 'LangChain', 'LlamaIndex'],
        libraries: ['PyTorch', 'TensorFlow', 'Scikit-learn', 'Transformers', 'Pandas'],
        databases: ['PostgreSQL', 'MongoDB', 'Redis', 'Vector DBs'],
        cloud: ['Azure AI Services', 'AWS SageMaker', 'AWS Lambda', 'GCP'],
        ml_ai: ['LLM Orchestration', 'RAG', 'Prompt Engineering', 'Fine-tuning', 'GNNs', 'GANs'],
        system_design: ['Microservices', 'Event-Driven Architecture', 'API Design'],
        devops: ['Docker', 'Kubernetes', 'GitLab CI/CD', 'Git'],
        tools: ['OpenAI API', 'Gemini API', 'TailwindCSS', 'MATLAB']
    },
    experience: [
        {
            company: 'inuTech GmbH',
            role: 'R&D Engineer (AI & Simulation)',
            start_date: '05.2022',
            end_date: 'Present',
            current: true,
            description: 'Leading AI/ML initiatives and building production-grade LLM-based systems.',
            achievements: [
                'Architected LLM-based AI agents using LangChain, FastAPI, and Azure OpenAI API, reducing processing times from 4-5 days to 2 hours',
                'Pioneered R&D of Graph Neural Network model to predict component strength, reducing reliance on FEM simulations',
                'Designed automated workflows for Finite Element simulations, reducing lead times by over 90%',
                'Engineered enterprise web applications using C#/.NET Core and Blazor for 10,000+ users'
            ],
            tech_stack: ['Python', 'LangChain', 'Azure OpenAI', 'FastAPI', 'C#/.NET', 'Docker'],
            location: 'Nuremberg, DE'
        },
        {
            company: 'Robert Bosch GmbH',
            role: 'Machine Learning Researcher (Master Thesis)',
            start_date: '10.2021',
            end_date: '03.2022',
            current: false,
            description: 'Conducted cutting-edge ML research for automotive systems.',
            achievements: [
                'Built ML-based hybrid model using NDDE in Julia to replace commercial solvers for time-dependent hydraulic simulations in braking systems'
            ],
            tech_stack: ['Julia', 'Python', 'ML', 'Scientific Computing'],
            location: 'Renningen, DE'
        },
        {
            company: 'Mercedes-Benz AG',
            role: 'CAE Automation Engineer',
            start_date: '11.2020',
            end_date: '05.2021',
            current: false,
            description: 'Automated engineering workflows for vehicle development.',
            achievements: [
                'Automated CAE workflows in Linux using Python, reducing manual effort by 40% across OptiSLang, ANSA, and LS-DYNA environments'
            ],
            tech_stack: ['Python', 'Linux', 'LS-DYNA', 'Automation'],
            location: 'Sindelfingen, DE'
        }
    ],
    projects: [
        {
            name: 'InterVue AI – Resume-Grounded AI Interview Platform',
            description: 'Two-page AI SaaS (Resume Studio + AI Interview Room) using Gemini-powered interviewer acting as FAANG-level Technical HR. Features resume parsing to skill graph conversion, adaptive interview questioning, and voice-first interaction.',
            tech_stack: ['Next.js', 'TypeScript', 'Gemini API', 'TailwindCSS', 'Voice AI'],
            role: 'Lead Developer',
            key_features: ['Resume Parsing', 'AI Interviewer', 'Voice Interaction', 'Real-time Analysis']
        },
        {
            name: 'NeuroSymbiotic CodeMind',
            description: 'Self-evolving AI system with agent memory, orchestration, and visualization. Integrated LLM-powered reasoning with dynamic agent evolution.',
            tech_stack: ['Python', 'LangChain', 'FastAPI', 'React'],
            role: 'AI Architect',
            key_features: ['Agent Memory', 'Self-Evolution', 'Consciousness-inspired AI']
        },
        {
            name: 'VedaQ AI',
            description: 'AI application combining ancient knowledge systems with modern AI. Multilingual conversational AI (English, Hindi, Hinglish) with integrated AI journaling.',
            tech_stack: ['Python', 'Gemini', 'Next.js', 'MongoDB'],
            role: 'Founder & Developer',
            key_features: ['Multilingual AI', 'Knowledge Systems', 'Context-aware Responses']
        }
    ],
    education: [
        {
            institution: 'University of Stuttgart',
            degree: 'M.Sc.',
            field: 'Computational Mechanics',
            start_date: '2019',
            end_date: '2022',
            gpa: '1.4 (German Scale)',
            relevant_coursework: ['Machine Learning', 'Scientific Programming', 'CVAEs/GenAI']
        },
        {
            institution: 'IIT Dhanbad (ISM)',
            degree: 'B.Tech.',
            field: 'Mechanical Engineering',
            start_date: '2011',
            end_date: '2015',
            relevant_coursework: ['Mathematics', 'Physics', 'Engineering']
        }
    ],
    confidence_map: {},
    gap_signals: [],
    extracted_at: new Date().toISOString(),
    designSettings: {
        colorScheme: 'standard',
        font: 'inter',
        showPhoto: true
    }
};

// Sample 2: Mukesh Kumar - AI Engineer & Full-Stack Developer
export const SAMPLE_RESUME_2: ResumeData = {
    profile: {
        name: 'Mukesh Kumar',
        email: 'mukesh.kumar@theqbitlabs.com',
        phone: '+91 98765 43210',
        location: 'Bangalore, India',
        title: 'AI Engineer & Full-Stack Developer',
        summary: 'Innovative AI Engineer with expertise in building scalable full-stack applications and implementing machine learning solutions. Passionate about creating impactful products that leverage cutting-edge AI technologies to solve real-world problems.',
        linkedin: 'linkedin.com/in/mukesh-kumar-ai',
        github: 'github.com/mukesh-kumar',
        website: 'theqbitlabs.com',
        photoUrl: '/samples/profile-mukesh.jpg'
    },
    skills: {
        languages: ['Python', 'JavaScript', 'TypeScript', 'Go', 'SQL'],
        frameworks: ['React', 'Next.js', 'Node.js', 'FastAPI', 'Django'],
        libraries: ['TensorFlow', 'PyTorch', 'Hugging Face', 'OpenCV', 'NumPy'],
        databases: ['PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch'],
        cloud: ['AWS', 'GCP', 'Azure', 'Vercel', 'Railway'],
        ml_ai: ['NLP', 'Computer Vision', 'Deep Learning', 'MLOps', 'Model Deployment'],
        system_design: ['REST APIs', 'GraphQL', 'Microservices', 'Serverless'],
        devops: ['Docker', 'GitHub Actions', 'Terraform', 'CI/CD'],
        tools: ['VS Code', 'Figma', 'Postman', 'Jira']
    },
    experience: [
        {
            company: 'TheQbitLabs',
            role: 'Co-Founder & Lead AI Engineer',
            start_date: '01.2023',
            end_date: 'Present',
            current: true,
            description: 'Leading AI product development and engineering team.',
            achievements: [
                'Built AI-powered SaaS products serving 5000+ users with 99.9% uptime',
                'Developed custom LLM solutions reducing client operational costs by 60%',
                'Implemented RAG-based knowledge systems for enterprise clients',
                'Led a team of 8 engineers across frontend, backend, and ML'
            ],
            tech_stack: ['Python', 'TypeScript', 'React', 'FastAPI', 'AWS'],
            location: 'Bangalore, India'
        },
        {
            company: 'TechMahindra',
            role: 'Senior Software Engineer',
            start_date: '06.2020',
            end_date: '12.2022',
            current: false,
            description: 'Developed enterprise solutions for automotive clients.',
            achievements: [
                'Designed microservices architecture handling 1M+ daily transactions',
                'Built real-time analytics dashboard reducing decision time by 40%',
                'Mentored junior developers and conducted code reviews'
            ],
            tech_stack: ['Java', 'Spring Boot', 'React', 'PostgreSQL', 'Docker'],
            location: 'Pune, India'
        },
        {
            company: 'Infosys',
            role: 'Software Developer',
            start_date: '07.2018',
            end_date: '05.2020',
            current: false,
            description: 'Full-stack development for banking applications.',
            achievements: [
                'Developed secure payment gateway integration for major banks',
                'Optimized database queries improving response time by 50%'
            ],
            tech_stack: ['Java', 'Angular', 'Oracle', 'REST APIs'],
            location: 'Hyderabad, India'
        }
    ],
    projects: [
        {
            name: 'AI Document Analyzer',
            description: 'Intelligent document processing system using OCR and NLP to extract structured data from unstructured documents.',
            tech_stack: ['Python', 'FastAPI', 'Tesseract', 'spaCy', 'React'],
            role: 'Lead Developer',
            key_features: ['OCR', 'NLP', 'Data Extraction', 'API']
        },
        {
            name: 'Smart Inventory Management',
            description: 'ML-powered inventory prediction system that reduced stockouts by 35% and overstock by 25%.',
            tech_stack: ['Python', 'TensorFlow', 'Flask', 'PostgreSQL'],
            role: 'ML Engineer',
            key_features: ['Demand Forecasting', 'Real-time Alerts', 'Analytics Dashboard']
        }
    ],
    education: [
        {
            institution: 'National Institute of Technology (NIT) Surathkal',
            degree: 'B.Tech.',
            field: 'Computer Science & Engineering',
            start_date: '2014',
            end_date: '2018',
            gpa: '8.5/10',
            relevant_coursework: ['Data Structures', 'Machine Learning', 'Database Systems']
        }
    ],
    confidence_map: {},
    gap_signals: [],
    extracted_at: new Date().toISOString(),
    designSettings: {
        colorScheme: 'teal',
        font: 'lato',
        showPhoto: true
    }
};

// Sample 3: Neha Pandey - Talent Acquisition Executive
export const SAMPLE_RESUME_3: ResumeData = {
    profile: {
        name: 'Neha Pandey',
        email: 'jnehha@gmail.com',
        phone: '9971380106',
        location: 'Uttam Nagar, Delhi',
        title: 'Talent Acquisition Executive',
        summary: 'Strategic Talent Acquisition Executive with a robust track record in end-to-end recruitment, stakeholder engagement, and process optimization. Expert in leveraging AI-driven tools like Paradox and platforms like Workday to identifying top-tier talent. Proven ability to reduce time-to-hire metrics and enhance candidate experience while aligning recruitment strategies with organizational goals.',
        linkedin: 'linkedin.com/in/neha-pandey', // Placeholder based on content
        github: '', // Not applicable
        photoUrl: '/samples/profile-neha.jpg' // Placeholder
    },
    skills: {
        languages: ['English (Professional)', 'Hindi (Native)', 'Spanish (A1 - Basic)'],
        frameworks: [],
        libraries: [],
        databases: [],
        cloud: [],
        ml_ai: [],
        system_design: [],
        devops: [],
        tools: ['Workday', 'Paradox Scheduling', 'LinkedIn Recruiter', 'Naukri', 'MS Excel', 'Outlook', 'Abacus']
        // Note: soft skills like Stakeholder Management, Negotiation, etc. are highlighted in experience section
    },
    experience: [
        {
            company: 'Johnson Controls',
            role: 'Talent Acquisition Executive',
            start_date: '09.2023',
            end_date: 'Present',
            current: true,
            description: 'Managing end-to-end recruitment for internal and external hires.',
            achievements: [
                'Orchestrated full-cycle recruitment using Workday and Paradox AI, significantly improving scheduling efficiency',
                'Managed internal mobility and early talent hiring, ensuring seamless transitions and positive candidate experiences',
                'Collaborated with leadership to forecast hiring needs and defined salary guidelines with HRBP',
                'Maintained 100% compliance in ATS tracking and documentation for audits'
            ],
            tech_stack: ['Workday', 'Paradox', 'LinkedIn Recruiter', 'Excel'],
            location: 'New Delhi, India'
        },
        {
            company: 'R1 RCM',
            role: 'Human Response Executive',
            start_date: '03.2022',
            end_date: '09.2023',
            current: false,
            description: 'Handled high-volume recruitment and compliance operations.',
            achievements: [
                'Executed end-to-end recruitment including screening, sourcing, and validating profiles via Naukri and LinkedIn',
                'Managed walk-in drives and coordinated complex interview panels via Microsoft Teams',
                'Oversaw Background Verification (BGV) and compliance protocols for all new hires',
                'Negotiated offers and managed vendor relationships for external hiring'
            ],
            tech_stack: ['Naukri', 'LinkedIn', 'Teams', 'Excel'],
            location: 'Gurgaon, India'
        },
        {
            company: 'Accenture',
            role: 'Recruiter Analyst',
            start_date: '06.2021',
            end_date: '03.2022',
            current: false,
            description: 'Focused on client-centric recruitment and vendor management.',
            achievements: [
                'Coordinated with global clients to close critical demands within strict deadlines',
                'Managed end-to-end recruitment and facilitated smooth onboarding for new hires',
                'Maintained strong vendor relationships to support diversity and non-diversity hiring goals',
                'Executed targeted recruitment campaigns to attract niche talent'
            ],
            tech_stack: ['Internal Systems', 'Vendor Management', 'Excel'],
            location: 'Gurgaon, India'
        },
        {
            company: 'Support Starts Corporate Pvt Ltd',
            role: 'HR Coordinator',
            start_date: '03.2019',
            end_date: '06.2020',
            current: false,
            description: 'Managed foundational HR and recruitment activities.',
            achievements: [
                'Posted job ads, reviewed resumes, and managed the complete hiring pipeline',
                'Sourced candidates through diverse channels including social media and databases',
                'Conducted initial screening and interviews to evaluate candidate fit'
            ],
            tech_stack: ['Job Boards', 'Social Media', 'Excel'],
            location: 'Delhi, India'
        }
    ],
    projects: [],
    education: [
        {
            institution: 'IP University (VIPS)',
            degree: 'BBA',
            field: 'Business Administration',
            start_date: '2018',
            end_date: '2021',
            gpa: '',
            relevant_coursework: ['Human Resource Management', 'Business Communication', 'Management Principles']
        }
    ],
    confidence_map: {},
    gap_signals: [],
    extracted_at: new Date().toISOString(),
    designSettings: {
        colorScheme: 'purple',
        font: 'inter',
        showPhoto: true
    }
};

// Export all samples
export const SAMPLE_RESUMES = [SAMPLE_RESUME_1, SAMPLE_RESUME_2, SAMPLE_RESUME_3];

// Get sample by index (0, 1, or 2)
export const getSampleResume = (index: number): ResumeData => {
    return SAMPLE_RESUMES[index % SAMPLE_RESUMES.length];
};
