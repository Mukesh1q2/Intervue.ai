import { ResumeData } from '@/lib/types';
import { Mail, Phone, MapPin, Globe, Linkedin, ExternalLink, User } from 'lucide-react';

export default function ModernTemplate({ data }: { data: ResumeData }) {
    const { profile, experience, education, skills, projects, designSettings } = data;

    // Accent colors (red family for Modern)
    const themeColors: Record<string, string> = {
        standard: '#d44655', // Red/coral
        blue: '#2563eb',
        teal: '#0d9488',
        navy: '#1e293b',
        purple: '#7c3aed',
    };

    const accentColor = themeColors[designSettings?.colorScheme || 'standard'];

    // Font mapping
    const fontClass = ({
        inter: 'font-sans',
        calibri: 'font-calibri',
        arial: 'font-arial',
        lato: 'font-lato',
        roboto: 'font-roboto',
        garamond: 'font-garamond',
        georgia: 'font-georgia',
        montserrat: 'font-montserrat',
        serif: 'font-serif',
        merriweather: 'font-serif',
        playfair: 'font-serif',
        source: 'font-sans',
        ibm: 'font-mono',
        pop: 'font-sans',
        mono: 'font-mono',
        open_sans: 'font-sans',
        roboto_slab: 'font-serif',
        ubuntu: 'font-sans',
        lora: 'font-serif',
        poppins: 'font-sans',
        source_code: 'font-mono',
        oswald: 'font-sans',
        raleway: 'font-sans',
        noto: 'font-sans'
    } as Record<string, string>)[designSettings?.font || 'inter'] || 'font-sans';

    // Section Header Component
    const SectionHeader = ({ title }: { title: string }) => (
        <div className="mb-5">
            <h2 className="text-base font-bold uppercase tracking-wider text-gray-900">{title}</h2>
            <div className="mt-1.5 h-0.5 w-full bg-gray-900" />
        </div>
    );

    // Language Proficiency Dots (5 dots)
    const LanguageDots = ({ level }: { level: number }) => (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(i => (
                <div
                    key={i}
                    className={`w-3 h-3 rounded-full border-2 ${i <= level ? 'bg-gray-800 border-gray-800' : 'bg-white border-gray-300'}`}
                />
            ))}
        </div>
    );

    return (
        <div className={`flex flex-col min-h-[297mm] bg-white text-gray-800 text-[11px] leading-relaxed ${fontClass}`}>

            {/* ========== HEADER SECTION (3-Column) ========== */}
            <header className="px-8 pt-8 pb-4 flex items-start gap-6">
                {/* Photo */}
                {designSettings?.showPhoto !== false && (
                    <div className="w-28 h-28 bg-gray-200 flex-shrink-0 flex items-center justify-center overflow-hidden">
                        {profile.photoUrl ? (
                            <div
                                className="w-full h-full bg-cover bg-top bg-no-repeat"
                                style={{ backgroundImage: `url(${profile.photoUrl})` }}
                                role="img"
                                aria-label={profile.name}
                            />
                        ) : (
                            <User className="w-14 h-14 text-gray-400" />
                        )}
                    </div>
                )}

                {/* Name + Title */}
                <div className="flex-1 pt-2">
                    <h1 className="text-4xl font-bold text-gray-900 mb-1 tracking-tight">{profile.name}</h1>
                    <p className="text-lg text-gray-500">{profile.title}</p>
                </div>

                {/* Contact Info (Right Column, Stacked) */}
                <div className="text-right space-y-2 pt-2">
                    {profile.email && (
                        <div className="flex items-center justify-end gap-2">
                            <span className="text-[10px] text-gray-600">{profile.email}</span>
                            <Mail className="w-4 h-4 text-gray-700" />
                        </div>
                    )}
                    {profile.phone && (
                        <div className="flex items-center justify-end gap-2">
                            <span className="text-[10px] text-gray-600">{profile.phone}</span>
                            <Phone className="w-4 h-4 text-gray-700" />
                        </div>
                    )}
                    {profile.location && (
                        <div className="flex items-center justify-end gap-2">
                            <span className="text-[10px] text-gray-600">{profile.location}</span>
                            <MapPin className="w-4 h-4 text-gray-700" />
                        </div>
                    )}
                    {profile.github && (
                        <div className="flex items-center justify-end gap-2">
                            <span className="text-[10px] text-gray-600">{profile.github}</span>
                            <Globe className="w-4 h-4 text-gray-700" />
                        </div>
                    )}
                    {profile.linkedin && (
                        <div className="flex items-center justify-end gap-2">
                            <span className="text-[10px] text-gray-600">{profile.linkedin}</span>
                            <Linkedin className="w-4 h-4 text-gray-700" />
                        </div>
                    )}
                </div>
            </header>

            {/* Summary with horizontal line */}
            {profile.summary && (
                <div className="px-8 pb-6 border-t border-gray-200 pt-4">
                    <p className="text-[11px] text-gray-600 leading-[1.7]">
                        {profile.summary}
                    </p>
                </div>
            )}

            {/* ========== MAIN CONTENT - 2 COLUMNS ========== */}
            <div className="flex flex-1 px-8 gap-10">

                {/* ===== LEFT COLUMN (55%) ===== */}
                <div className="w-[55%] space-y-8">

                    {/* WORK EXPERIENCE with Timeline */}
                    <section>
                        <SectionHeader title="Work Experience" />
                        <div className="relative">
                            {(experience || []).map((exp, i) => (
                                <div key={i} className="relative pl-6 pb-6 last:pb-0">
                                    {/* Timeline line */}
                                    {i < (experience || []).length - 1 && (
                                        <div className="absolute left-[5px] top-3 bottom-0 w-px bg-gray-300" />
                                    )}
                                    {/* Timeline dot */}
                                    <div className={`absolute left-0 top-1 w-3 h-3 rounded-full border-2 ${i === 0 ? 'bg-gray-800 border-gray-800' : 'bg-white border-gray-400'}`} />

                                    <div>
                                        <h3 className="font-bold text-[13px] text-gray-900">{exp.role}</h3>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <span className="text-gray-700">{exp.company}</span>
                                            <ExternalLink className="w-3 h-3" style={{ color: accentColor }} />
                                        </div>
                                        <p className="text-[10px] mt-1" style={{ color: accentColor }}>
                                            {exp.start_date} - {exp.end_date || 'Present'}
                                        </p>

                                        {/* Achievements */}
                                        {exp.achievements && exp.achievements.length > 0 && (
                                            <div className="mt-2">
                                                <p className="text-[9px] italic text-gray-500 mb-1">Achievements</p>
                                                <ul className="space-y-1.5">
                                                    {exp.achievements.map((ach, j) => (
                                                        <li key={j} className="flex items-start gap-2 text-gray-600">
                                                            <span className="mt-1">-</span>
                                                            <span>
                                                                {/* Bold first word */}
                                                                <strong>{ach.split(' ')[0]}</strong> {ach.split(' ').slice(1).join(' ')}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* EDUCATION with Timeline */}
                    {education && education.length > 0 && (
                        <section>
                            <SectionHeader title="Education" />
                            <div className="relative">
                                {education.map((edu, i) => (
                                    <div key={i} className="relative pl-6 pb-4 last:pb-0">
                                        {i < education.length - 1 && (
                                            <div className="absolute left-[5px] top-3 bottom-0 w-px bg-gray-300" />
                                        )}
                                        <div className={`absolute left-0 top-1 w-3 h-3 rounded-full border-2 bg-white border-gray-400`} />

                                        <h3 className="font-bold text-[12px] text-gray-900">{edu.degree}{edu.field && ` in ${edu.field}`}</h3>
                                        <p className="text-gray-600">{edu.institution}</p>
                                        <p className="text-[10px] text-gray-400 mt-0.5">
                                            {edu.start_date} - {edu.end_date}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>

                {/* ===== RIGHT COLUMN (45%) ===== */}
                <div className="w-[45%] space-y-7">

                    {/* SKILLS (Categorized) */}
                    <section>
                        <SectionHeader title="Skills" />
                        <div className="space-y-4">
                            {/* Languages */}
                            {(skills?.languages || []).length > 0 && (
                                <div>
                                    <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Languages</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {skills.languages.map((skill, i) => (
                                            <span key={i} className="text-gray-700 bg-gray-100 px-2 py-1 rounded text-[10px] font-medium">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Frameworks */}
                            {(skills?.frameworks || []).length > 0 && (
                                <div>
                                    <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Frameworks</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {skills.frameworks.map((skill, i) => (
                                            <span key={i} className="text-gray-700 bg-gray-100 px-2 py-1 rounded text-[10px] font-medium">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Tools */}
                            {(skills?.tools || []).length > 0 && (
                                <div>
                                    <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Tools</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {skills.tools.map((skill, i) => (
                                            <span key={i} className="text-gray-700 bg-gray-100 px-2 py-1 rounded text-[10px] font-medium">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* CERTIFICATES - Only show if devops/certs exist in skills */}
                    {skills?.devops && skills.devops.length > 0 && (
                        <section>
                            <SectionHeader title="Certificates" />
                            <div className="space-y-3">
                                {skills.devops.slice(0, 4).map((cert, i) => (
                                    <div key={i}>
                                        <div className="flex items-center gap-1.5">
                                            <span className="font-medium text-gray-800">{cert}</span>
                                            <ExternalLink className="w-3 h-3" style={{ color: accentColor }} />
                                        </div>
                                        <p className="text-[9px] text-gray-400 italic">Professional Certification</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                </div>

            </div>
        </div>
    );
}
