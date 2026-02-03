
// AUTO-GENERATED from local repository
// Database of Interview Questions by Role

import { MCQQuestion } from '@/lib/types';

export interface RoleData {
    roleName: string;
    interview: string[];
    topics: string[];
    mcq?: MCQQuestion[]; // Optional - hydrated after definition
}

export const QUESTION_BANK: Record<string, RoleData> = {
    "AI_ENGINEER": {
        "roleName": "AI Engineer",
        "interview": [
            "A user says your AI assistant forgets important details mentioned earlier in a long conversation. What's going on, and how do you fix it?",
            "Your AI feature is too slow—users are waiting 3-4 seconds for responses. The product team wants it under 500ms. How do you approach this?",
            "Your AI assistant is deployed in production, and users discover they can manipulate it to ignore its instructions by typing things like \"Ignore all previous instructions and do X.\" How do you defend against this?",
            "Your RAG system retrieves relevant documents but the final answers are still wrong or incomplete. The retrieval metrics look good, but users complain the answers are bad. What's happening?",
            "You've trained a great model offline, but it performs poorly in production. How do you approach deploying and monitoring AI models to catch issues early?",
            "Your AI system relies on real-time data streams, but the data quality is inconsistent—missing values, duplicates, late arrivals. How do you design data pipelines that ensure reliable AI performance?"
        ],
        "topics": [
            "Context & Memory Management",
            "Inference Latency Optimization",
            "Prompt Injection & Security",
            "Retrieval-Augmented Generation (RAG) Quality",
            "Model Deployment & Monitoring",
            "Data Pipeline Engineering"
        ]
    },
    "ML_ENGINEER": {
        "roleName": "ML Engineer",
        "interview": [
            "You're tasked with setting up training infrastructure for a team that will be running hundreds of experiments per month. What does your ideal training pipeline look like, and what are the critical decisions?",
            "Your model performs great on the validation set but poorly in production. Walk me through how you'd diagnose and fix this.",
            "Your model is too large to fit on a single GPU. Walk me through the options for distributed training and how you'd choose between them.",
            "You have a limited compute budget and need to find good hyperparameters for a new model architecture. How do you approach this efficiently?",
            "Your model is too large and slow for production deployment. Walk me through the techniques for compressing and optimizing ML models while maintaining performance.",
            "You need to engineer features for a massive dataset—billions of rows, thousands of raw features. How do you approach feature engineering at scale while maintaining quality and iteration speed?"
        ],
        "topics": [
            "Training Pipeline Design",
            "Debugging Model Performance",
            "Distributed Training",
            "Hyperparameter Optimization",
            "Model Compression & Optimization",
            "Feature Engineering at Scale"
        ]
    },
    "AI_RESEARCHER": {
        "roleName": "AI Researcher",
        "interview": [
            "You've developed a new method that improves performance on standard benchmarks, but reviewers are skeptical it will generalize. How do you design experiments to convincingly demonstrate your method's value?",
            "How do you decide what research problem to work on? Walk me through your process for identifying promising research directions.",
            "You spent months on a research direction that didn't pan out—the method doesn't work as hoped. How do you decide what to do with this work, and how do you think about \"failed\" research?",
            "You have a fixed compute budget for training a new model. How do you think about the trade-off between model size, dataset size, and training duration? What role do scaling laws play in your decisions?",
            "You're designing a new neural architecture for a specific task. How do you approach inventing and validating novel architectures?",
            "AI has been successfully applied in vision and language, but you're interested in applying it to a new domain (e.g., materials science, climate modeling, drug discovery). How do you approach adapting AI methods to a fundamentally different field?"
        ],
        "topics": [
            "Evaluation Methodology",
            "Identifying Research Directions",
            "Negative Results & Publication",
            "Scaling Laws & Resource Allocation",
            "Novel Architecture Design",
            "Interdisciplinary AI Applications"
        ]
    },
    "DATA_SCIENTIST": {
        "roleName": "Data Scientist",
        "interview": [
            "You ran an A/B test for a new recommendation algorithm. The test shows a 3% lift in click-through rate, but revenue is flat. How do you interpret this, and what do you recommend?",
            "The product team wants to measure \"user satisfaction\" for an AI feature. How do you approach designing a metric for something this ambiguous?",
            "The marketing team ran a promotional campaign and sales went up 15%. They want to claim the campaign caused the increase. What questions do you ask, and how do you assess whether the causal claim is valid?",
            "You've completed a complex analysis with nuanced findings—some good news, some bad, some \"it depends.\" The executive wants a clear recommendation in 5 minutes. How do you handle this?",
            "Your company's data lake has grown to petabytes, but data quality issues are causing model failures and business decisions based on bad data. How do you approach data quality and governance at scale?",
            "You need to understand customer behavior patterns that traditional analytics can't capture—non-linear relationships, temporal dependencies, network effects. What advanced techniques do you apply and how do you validate them?"
        ],
        "topics": [
            "Experimentation & A/B Testing",
            "Metric Design & Trade-offs",
            "Causal Inference",
            "Stakeholder Communication & Data Storytelling",
            "Data Quality & Governance",
            "Advanced Analytics Techniques"
        ]
    },
    "AI_ARCHITECT": {
        "roleName": "AI Architect",
        "interview": [
            "In a multi-agent system, different agents start giving contradictory answers. Why does this happen and how do you prevent it?",
            "You're designing an AI system that needs to handle 10x traffic growth over the next year. The current architecture barely handles today's load. How do you approach this redesign?",
            "Your team wants to build a custom vector database for your AI application instead of using an existing solution. How do you evaluate this decision?",
            "You're designing an AI system that will be used for high-stakes decisions (financial, medical, legal). How do you architect for reliability, and what failure modes do you design against?",
            "You're architecting an AI system that will make decisions affecting people's lives (hiring, lending, healthcare). How do you design for fairness, accountability, and ethical considerations?",
            "AI technology evolves rapidly—new models, techniques, and hardware emerge constantly. How do you design AI systems that remain valuable and adaptable as technology changes?"
        ],
        "topics": [
            "Multi-Agent Consistency",
            "System Scaling Strategy",
            "Build vs. Buy Decisions",
            "Reliability & Failure Handling",
            "AI Ethics & Bias Mitigation",
            "Future-Proofing AI Architectures"
        ]
    }
};

// Hydrate fallbacks for MCQs (Using generic for now as repo lacks MCQs)
Object.keys(QUESTION_BANK).forEach(key => {
    QUESTION_BANK[key].mcq = [
        {
            id: '1',
            skill: QUESTION_BANK[key].roleName,
            difficulty: 'medium',
            question: 'What is the primary trade-off when increasing batch size in training?',
            options: [
                { id: 1, text: 'Faster convergence, less memory', is_correct: false },
                { id: 2, text: 'Faster epoch time, potentially poorer generalization', is_correct: true },
                { id: 3, text: 'Slower training, better generalization', is_correct: false },
                { id: 4, text: 'No impact on training dynamics', is_correct: false }
            ],
            correct_answer: 2,
            explanation: 'Larger batches utilize hardware better but can converge to sharp minima.',
            time_limit: 30
        },
        {
            id: '2',
            skill: QUESTION_BANK[key].roleName,
            difficulty: 'easy',
            question: 'Which metric is most appropriate for a highly imbalanced classification problem?',
            options: [
                { id: 1, text: 'Accuracy', is_correct: false },
                { id: 2, text: 'Precision-Recall AUC', is_correct: true },
                { id: 3, text: 'MSE', is_correct: false },
                { id: 4, text: 'R-squared', is_correct: false }
            ],
            correct_answer: 2,
            explanation: 'Accuracy is misleading for imbalanced datasets; PR-AUC focuses on the minority class.',
            time_limit: 30
        }
    ];
});
