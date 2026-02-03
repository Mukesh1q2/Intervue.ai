import { ResumeData } from '@/lib/types';
import { Mail, Phone, MapPin, Linkedin, Link as LinkIcon, GraduationCap, Globe } from 'lucide-react';

export default function SkillBasedTemplate({ data }: { data: ResumeData }) {
    const { profile, experience, education, skills, projects, designSettings } = data;

    const themeColors = {
        standard: '#3b82f6', // Blue (Default)
        blue: '#3b82f6',
        teal: '#14b8a6',
        navy: '#64748b',
        purple: '#a855f7',
    };

    const sidebarColors = {
        standard: '#1c2b39',
        blue: '#172554',
        teal: '#115e59',
        navy: '#0f172a',
        purple: '#4c1d95',
    };

    const scheme = designSettings?.colorScheme || 'standard';
    const accentColor = themeColors[scheme];
    const sidebarColor = sidebarColors[scheme];

    // Dynamic Font Class
    const fontClass = ({
        inter: 'font-sans',
        roboto: 'font-mono',
        serif: 'font-serif',
        calibri: 'font-calibri',
        arial: 'font-arial',
        lato: 'font-lato',
        garamond: 'font-garamond',
        georgia: 'font-georgia',
        montserrat: 'font-montserrat',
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

    return (
        <div className={`flex min-h-[297mm] bg-white text-slate-800 ${fontClass}`}>

            {/* LEFT SIDEBAR (Dark - 35%) */}
            <aside className="w-[35%] text-white p-8 space-y-10 flex flex-col" style={{ backgroundColor: sidebarColor }}>

                {/* Photo Area */}
                {designSettings?.showPhoto !== false && (
                    <div className="w-32 h-32 mx-auto bg-white/10 rounded-full flex items-center justify-center text-white/30 border-2 border-white/10 overflow-hidden">
                        {profile.photoUrl ? (
                            <div
                                className="w-full h-full bg-cover bg-center bg-no-repeat"
                                style={{ backgroundImage: `url(${profile.photoUrl})` }}
                                role="img"
                                aria-label={profile.name}
                            />
                        ) : (
                            <span className="text-xs uppercase font-bold tracking-widest">Photo</span>
                        )}
                    </div>
                )}

                {/* Contact Info */}
                <div className="space-y-4 text-sm">
                    <h3 className="font-bold uppercase tracking-wider mb-4 border-b border-white/10 pb-2" style={{ color: accentColor }}>Contact</h3>

                    {profile.email && (
                        <div className="flex flex-col">
                            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Email</span>
                            <span className="text-gray-100 break-all">{profile.email}</span>
                        </div>
                    )}
                    {profile.phone && (
                        <div className="flex flex-col">
                            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Phone</span>
                            <span className="text-gray-100">{profile.phone}</span>
                        </div>
                    )}
                    {profile.location && (
                        <div className="flex flex-col">
                            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Location</span>
                            <span className="text-gray-100">{profile.location}</span>
                        </div>
                    )}
                    {profile.linkedin && (
                        <div className="flex flex-col">
                            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">LinkedIn</span>
                            <span className="text-gray-100 break-all">{profile.linkedin}</span>
                        </div>
                    )}
                </div>

                {/* Hard Skills (List) */}
                <div className="flex-1">
                    <h3 className="font-bold uppercase tracking-wider mb-4 border-b border-white/10 pb-2" style={{ color: accentColor }}>Skills</h3>
                    <ul className="space-y-2 text-sm text-gray-200">
                        {(skills ? [...(skills.languages || []), ...(skills.frameworks || [])] : []).map(skill => (
                            <li key={skill} className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
                                {skill}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Soft Skills (Pills) */}
                {(skills?.tools || []).length > 0 && (
                    <div>
                        <h3 className="font-bold uppercase tracking-wider mb-4 border-b border-white/10 pb-2" style={{ color: accentColor }}>Tools & Soft Skills</h3>
                        <div className="flex flex-wrap gap-2">
                            {(skills?.tools || []).map(tool => (
                                <span key={tool} className="text-xs bg-white/10 px-2 py-1 rounded-md text-gray-200">
                                    {tool}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </aside>


            {/* RIGHT CONTENT (65%) */}
            <div className="w-[65%] p-10 pt-12">

                {/* Minimal Header */}
                <header className="mb-10 text-left">
                    <h1 className="text-5xl font-bold uppercase tracking-tight mb-2" style={{ color: sidebarColor }}>{profile.name}</h1>
                    <p className="text-2xl font-light uppercase tracking-wide mb-6" style={{ color: accentColor }}>{profile.title}</p>

                    <div className="p-4 bg-gray-50 border-l-4 text-sm text-gray-600 leading-relaxed italic" style={{ borderColor: accentColor }}>
                        {profile.summary}
                    </div>
                </header>

                {/* Work Experience (Timeline) */}
                <section className="mb-10">
                    <h2 className="text-xl font-bold uppercase tracking-wider mb-6 flex items-center gap-2" style={{ color: sidebarColor }}>
                        <div className="w-8 h-8 text-white flex items-center justify-center rounded" style={{ backgroundColor: sidebarColor }}>
                            <span className="text-xs font-bold">EXP</span>
                        </div>
                        Work Experience
                    </h2>

                    <div className="space-y-0 border-l-2 border-gray-200 ml-4 pl-8 relative">
                        {(experience || []).map((exp, i) => (
                            <div key={i} className="mb-8 relative">
                                {/* Dot */}
                                <div className="absolute -left-[41px] top-1 w-4 h-4 bg-white border-4 rounded-full" style={{ borderColor: accentColor }} />

                                <div className="flex justify-between items-baseline mb-1">
                                    <h3 className="font-bold text-lg" style={{ color: sidebarColor }}>{exp.role}</h3>
                                    <span className="text-xs font-bold uppercase" style={{ color: accentColor }}>{exp.start_date} - {exp.end_date || 'Present'}</span>
                                </div>

                                <p className="text-sm font-semibold text-gray-500 mb-2">{exp.company}, {exp.location}</p>

                                <p className="text-sm text-gray-600 leading-relaxed max-w-lg mb-2">{exp.description}</p>
                                {exp.achievements && exp.achievements.length > 0 && (
                                    <ul className="text-sm text-gray-500 list-disc list-outside ml-4 space-y-1">
                                        {exp.achievements.slice(0, 3).map((ach, j) => (
                                            <li key={j}>{ach}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                {/* Education */}
                {education && education.length > 0 && (
                    <section>
                        <h2 className="text-xl font-bold uppercase tracking-wider mb-6 flex items-center gap-2" style={{ color: sidebarColor }}>
                            <div className="w-8 h-8 text-white flex items-center justify-center rounded" style={{ backgroundColor: sidebarColor }}>
                                <GraduationCap className="w-4 h-4" />
                            </div>
                            Education
                        </h2>

                        <div className="grid grid-cols-1 gap-4 ml-4">
                            {education.map((edu, i) => (
                                <div key={i} className="flex justify-between items-center border-b border-gray-100 pb-2">
                                    <div>
                                        <h3 className="font-bold" style={{ color: sidebarColor }}>{edu.institution}</h3>
                                        <p className="text-sm" style={{ color: accentColor }}>{edu.degree}</p>
                                    </div>
                                    <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">{edu.start_date} - {edu.end_date}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

            </div>
        </div>
    );
}
