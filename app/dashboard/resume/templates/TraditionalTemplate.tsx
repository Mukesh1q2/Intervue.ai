import { ResumeData } from '@/lib/types';
import { Mail, Phone, MapPin, Linkedin, ExternalLink } from 'lucide-react';

export default function TraditionalTemplate({ data }: { data: ResumeData }) {
    const { profile, experience, education, skills } = data;

    // Theme colors for accent (Corporate Palette)
    const themeColors: Record<string, string> = {
        standard: '#2d3748', // Charcoal
        blue: '#1a365d',     // Navy
        teal: '#234e52',     // Deep Teal
        navy: '#0f172a',     // Slate
        purple: '#44337a',   // Executive Purple
    };

    const accentColor = themeColors[data.designSettings?.colorScheme || 'standard'];

    // Extended Font Mapping
    const fontClass = ({
        inter: 'font-sans',
        calibri: 'font-calibri',
        arial: 'font-arial',
        lato: 'font-lato',
        roboto: 'font-roboto',
        garamond: 'font-garamond',
        georgia: 'font-georgia',
        montserrat: 'font-montserrat',
        merriweather: 'font-merriweather',
        playfair: 'font-playfair',
        source: 'font-source',
        ibm: 'font-ibm',
        serif: 'font-serif',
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
    } as Record<string, string>)[data.designSettings?.font || 'inter'] || 'font-sans';

    return (
        <div className={`text-gray-900 bg-white min-h-[297mm] p-12 text-[10.5px] leading-relaxed ${fontClass}`}>

            {/* ========== HEADER ========== */}
            <header className="border-b-[3px] border-gray-900 pb-6 mb-6" style={{ borderColor: accentColor }}>
                <div className="flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-bold uppercase tracking-tight text-gray-900 mb-2">
                            {profile.name}
                        </h1>
                        <p className="text-sm font-medium text-gray-600 tracking-wide uppercase">
                            {profile.title}
                        </p>
                    </div>

                    {/* Contact Info (Right Aligned) */}
                    <div className="text-right space-y-1 text-gray-600">
                        {profile.email && (
                            <div className="flex items-center justify-end gap-2">
                                <span>{profile.email}</span>
                                <Mail className="w-3 h-3" />
                            </div>
                        )}
                        {profile.phone && (
                            <div className="flex items-center justify-end gap-2">
                                <span>{profile.phone}</span>
                                <Phone className="w-3 h-3" />
                            </div>
                        )}
                        {profile.location && (
                            <div className="flex items-center justify-end gap-2">
                                <span>{profile.location}</span>
                                <MapPin className="w-3 h-3" />
                            </div>
                        )}
                        {profile.linkedin && (
                            <div className="flex items-center justify-end gap-2">
                                <span>{profile.linkedin}</span>
                                <Linkedin className="w-3 h-3" />
                            </div>
                        )}
                    </div>
                </div>

                {profile.summary && (
                    <p className="mt-4 text-gray-700 leading-relaxed max-w-3xl text-justify">
                        {profile.summary}
                    </p>
                )}
            </header>

            {/* ========== EXPERIENCE ========== */}
            <section className="mb-6">
                <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-300 pb-1 mb-4" style={{ color: accentColor }}>
                    Professional Experience
                </h2>
                <div className="space-y-5">
                    {(experience || []).map((exp, i) => (
                        <div key={i}>
                            <div className="flex justify-between items-baseline mb-1">
                                <h3 className="font-bold text-[12px] text-gray-900">
                                    {exp.role}
                                    {exp.company && <span className="font-normal text-gray-600"> | {exp.company}</span>}
                                </h3>
                                <span className="font-medium text-[10px] text-gray-500 italic whitespace-nowrap">
                                    {exp.start_date} – {exp.end_date || 'Present'} | {exp.location}
                                </span>
                            </div>

                            {(exp.achievements || []).length > 0 && (
                                <ul className="list-disc ml-4 space-y-1 text-gray-700">
                                    {(exp.achievements || []).map((ach, j) => (
                                        <li key={j} className="pl-1 marker:text-gray-400">
                                            {ach}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    ))}
                </div>
            </section>

            <div className="flex gap-8">
                {/* ========== EDUCATION (Left) ========== */}
                {(education || []).length > 0 && (
                    <div className="flex-1">
                        <section className="mb-6">
                            <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-300 pb-1 mb-4" style={{ color: accentColor }}>
                                Education
                            </h2>
                            <div className="space-y-4">
                                {(education || []).map((edu, i) => (
                                    <div key={i}>
                                        <div className="flex justify-between items-baseline">
                                            <h3 className="font-bold text-gray-900">{edu.institution}</h3>
                                            <span className="italic text-gray-500 text-[10px]">
                                                {edu.start_date} - {edu.end_date}
                                            </span>
                                        </div>
                                        <p className="text-gray-700">
                                            {edu.degree} {edu.field && `in ${edu.field}`}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                )}

                {/* ========== SKILLS (Right) ========== */}
                <div className="flex-1">
                    <section className="mb-6">
                        <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-300 pb-1 mb-4" style={{ color: accentColor }}>
                            Skills & Technologies
                        </h2>

                        {(skills?.languages || []).length > 0 && (
                            <div className="mb-3">
                                <span className="font-bold text-gray-900">Languages: </span>
                                <span className="text-gray-700">{skills.languages.join(', ')}</span>
                            </div>
                        )}

                        {(skills?.frameworks || []).length > 0 && (
                            <div className="mb-3">
                                <span className="font-bold text-gray-900">Frameworks: </span>
                                <span className="text-gray-700">{skills.frameworks.join(', ')}</span>
                            </div>
                        )}

                        {(skills?.tools || []).length > 0 && (
                            <div className="mb-3">
                                <span className="font-bold text-gray-900">Tools: </span>
                                <span className="text-gray-700">{skills.tools.join(', ')}</span>
                            </div>
                        )}

                        {/* Certs/Awards - Removed hardcoded section */}
                    </section>
                </div>
            </div>

            {/* ========== PROJECTS (Optional) ========== */}
            {(data.projects || []).length > 0 && (
                <section>
                    <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-300 pb-1 mb-4" style={{ color: accentColor }}>
                        Key Projects
                    </h2>
                    <div className="grid grid-cols-2 gap-4">
                        {data.projects.map((proj, i) => (
                            <div key={i} className="mb-2">
                                <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-bold text-gray-900">{proj.name}</h3>
                                    {(proj.github_url || proj.demo_url) && <ExternalLink className="w-2.5 h-2.5 text-gray-400" />}
                                </div>
                                <p className="text-gray-700 leading-snug">
                                    {proj.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

        </div>
    );
}
