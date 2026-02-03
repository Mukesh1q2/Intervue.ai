'use client';

import { useResumeStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { TemplateId } from '@/lib/types';
import { Check, LayoutTemplate, User } from 'lucide-react';
import { SAMPLE_RESUME_1 } from '@/lib/sampleResumes';

const TEMPLATES: { id: TemplateId; name: string; description: string; color: string; headerStyle: string }[] = [
    {
        id: 'traditional',
        name: 'Traditional',
        description: 'Clean, ATS-optimized layout for conservative industries.',
        color: 'bg-slate-700',
        headerStyle: 'border-l-4 border-slate-800'
    },
    {
        id: 'modern',
        name: 'Modern',
        description: 'Sleek design with visual hierarchy for tech & creatives.',
        color: 'bg-white',
        headerStyle: 'border-b-2 border-gray-800'
    },
    {
        id: 'hybrid',
        name: 'Hybrid',
        description: 'Balanced mix of visual flair and professional structure.',
        color: 'bg-gradient-to-b from-slate-800 to-teal-600',
        headerStyle: 'rounded-bl-3xl'
    },
    {
        id: 'skill-based',
        name: 'Skill-Based',
        description: 'Highlights capabilities over chronological experience.',
        color: 'bg-indigo-600',
        headerStyle: 'bg-gradient-to-r from-indigo-600 to-purple-600'
    },
    {
        id: 'executive',
        name: 'Executive',
        description: 'Minimalist, high-impact design for leadership roles.',
        color: 'bg-gray-900',
        headerStyle: 'border-t-4 border-amber-500'
    },
];

// Mini Preview Component
function MiniPreview({ templateId, selected }: { templateId: TemplateId; selected: boolean }) {
    const template = TEMPLATES.find(t => t.id === templateId);
    const sample = SAMPLE_RESUME_1;

    return (
        <div className={cn(
            "h-28 w-full bg-white rounded-t-lg overflow-hidden relative transition-all",
            selected ? "ring-2 ring-primary ring-offset-1" : "opacity-90 group-hover:opacity-100"
        )}>
            {/* Simulated Template Preview */}
            <div className="p-2 scale-[0.35] origin-top-left w-[280%] h-[280%]">

                {/* Traditional Preview */}
                {templateId === 'traditional' && (
                    <div className="bg-white">
                        <div className="flex items-start gap-3 p-3">
                            <div className="w-16 h-16 bg-gray-200 rounded relative">
                                <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-gray-800" />
                                <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-gray-800" />
                                {sample.profile.photoUrl ? (
                                    <img src={sample.profile.photoUrl} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <User className="w-8 h-8 text-gray-400 m-auto mt-4" />
                                )}
                            </div>
                            <div>
                                <div className="font-bold text-sm text-gray-800">{sample.profile.name}</div>
                                <div className="text-xs text-gray-500">{sample.profile.title}</div>
                            </div>
                        </div>
                        <div className="mx-3 h-6 bg-gray-800 rounded text-white text-[6px] flex items-center justify-center gap-2">
                            <span>✉ {sample.profile.email?.split('@')[0]}...</span>
                        </div>
                    </div>
                )}

                {/* Modern Preview */}
                {templateId === 'modern' && (
                    <div className="bg-white">
                        <div className="flex items-start p-3 gap-3 border-b-2 border-gray-200">
                            <div className="w-14 h-14 bg-gray-200">
                                {sample.profile.photoUrl ? (
                                    <img src={sample.profile.photoUrl} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <User className="w-7 h-7 text-gray-400 m-auto mt-3" />
                                )}
                            </div>
                            <div className="flex-1">
                                <div className="font-bold text-sm">{sample.profile.name}</div>
                                <div className="text-[8px] text-gray-500">{sample.profile.title}</div>
                            </div>
                            <div className="text-right text-[6px] text-gray-500">
                                <div>{sample.profile.email}</div>
                                <div>{sample.profile.phone}</div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Hybrid Preview */}
                {templateId === 'hybrid' && (
                    <div className="bg-white">
                        <div className="bg-slate-800 p-3 rounded-bl-2xl text-white">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full bg-gray-300 border-2 border-white overflow-hidden">
                                    {sample.profile.photoUrl ? (
                                        <img src={sample.profile.photoUrl} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <User className="w-6 h-6 text-gray-500 m-auto mt-2" />
                                    )}
                                </div>
                                <div>
                                    <div className="font-bold text-xs">{sample.profile.name}</div>
                                    <div className="text-[8px] text-teal-400">{sample.profile.title}</div>
                                </div>
                            </div>
                        </div>
                        <div className="mx-2 -mt-3 bg-teal-500 text-white rounded text-[6px] p-1.5 flex gap-2">
                            <span>✉ Email</span>
                            <span>📞 Phone</span>
                        </div>
                    </div>
                )}

                {/* Skill-Based Preview */}
                {templateId === 'skill-based' && (
                    <div className="bg-white">
                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 text-white text-center">
                            <div className="font-bold text-sm">{sample.profile.name}</div>
                            <div className="text-[8px]">{sample.profile.title}</div>
                        </div>
                        <div className="flex p-2 gap-1">
                            <div className="flex-1 text-[6px]">
                                <div className="font-bold mb-1">Skills</div>
                                <div className="flex flex-wrap gap-0.5">
                                    {sample.skills.languages.slice(0, 3).map(s => (
                                        <span key={s} className="bg-indigo-100 px-1 rounded text-[5px]">{s}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Executive Preview */}
                {templateId === 'executive' && (
                    <div className="bg-white border-t-4 border-amber-500">
                        <div className="p-4 text-center">
                            <div className="font-bold text-lg tracking-wider">{sample.profile.name}</div>
                            <div className="text-[8px] text-gray-500 uppercase tracking-widest">{sample.profile.title}</div>
                            <div className="h-px bg-gray-200 my-2" />
                            <div className="text-[6px] text-gray-400">
                                {sample.profile.email} • {sample.profile.phone}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function TemplateSelector() {
    const { resumeData, setTemplate } = useResumeStore();
    const currentTemplate = resumeData?.templateId || 'traditional';

    return (
        <div className="w-full bg-glass-light border-b border-glass-border p-4">
            <div className="flex items-center gap-2 mb-3 text-sm font-medium text-muted-foreground">
                <LayoutTemplate className="w-4 h-4" />
                Choose Template
            </div>

            <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar snap-x snap-mandatory">
                {TEMPLATES.map((template) => (
                    <button
                        key={template.id}
                        onClick={() => setTemplate(template.id)}
                        className={cn(
                            "flex-shrink-0 w-48 text-left rounded-xl border-2 transition-all duration-200 group relative overflow-hidden snap-center",
                            currentTemplate === template.id
                                ? "border-primary bg-primary/5"
                                : "border-transparent bg-glass-heavy hover:bg-glass-heavy/80"
                        )}
                    >
                        {/* Mini Template Preview */}
                        <MiniPreview templateId={template.id} selected={currentTemplate === template.id} />

                        <div className="p-3">
                            <div className="flex justify-between items-start mb-1">
                                <span className={cn(
                                    "font-semibold text-sm",
                                    currentTemplate === template.id ? "text-primary" : "text-foreground"
                                )}>
                                    {template.name}
                                </span>
                                {currentTemplate === template.id && (
                                    <div className="bg-primary rounded-full p-0.5">
                                        <Check className="w-3 h-3 text-white" />
                                    </div>
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                {template.description}
                            </p>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
}
