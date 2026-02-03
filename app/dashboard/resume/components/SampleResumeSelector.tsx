'use client';

import { motion } from 'framer-motion';
import { SAMPLE_RESUMES, getSampleResume } from '@/lib/sampleResumes';
import { useResumeStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { User, Check } from 'lucide-react';

export default function SampleResumeSelector() {
    const { setResumeData } = useResumeStore();

    const handleSelect = (index: number) => {
        const data = getSampleResume(index);
        setResumeData(data);
    };

    return (
        <div className="glass-card p-6 w-full max-w-2xl mx-auto mt-8">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Start with a Sample Profile
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {SAMPLE_RESUMES.map((resume, index) => (
                    <motion.button
                        key={index}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSelect(index)}
                        className="text-left group relative p-4 rounded-xl border border-glass-border bg-glass-light hover:bg-glass-heavy transition-all"
                    >
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                                {resume.profile.photoUrl ? (
                                    <img src={resume.profile.photoUrl} alt={resume.profile.name} className="w-full h-full rounded-full object-cover" />
                                ) : (
                                    <span className="text-sm font-bold text-primary">{resume.profile.name.charAt(0)}</span>
                                )}
                            </div>
                            <div>
                                <h4 className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">
                                    {resume.profile.name}
                                </h4>
                                <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                                    {resume.profile.title}
                                </p>
                            </div>
                        </div>

                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="p-1 bg-primary rounded-full">
                                <Check className="w-3 h-3 text-white" />
                            </div>
                        </div>
                    </motion.button>
                ))}
            </div>
        </div>
    );
}
