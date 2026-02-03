import { ResumeData } from '@/lib/types';
import { Mail, Phone, MapPin, Linkedin, Link as LinkIcon, Award, User, Layers } from 'lucide-react';

export default function ExecutiveTemplate({ data }: { data: ResumeData }) {
    const { profile, experience, education, skills, projects, designSettings } = data;

    const themeColors = {
        standard: '#2c3e50', // Slate/Navy
        blue: '#1e3a8a',
        teal: '#115e59',
        navy: '#0f172a',
        purple: '#581c87',
    };

    const scheme = designSettings?.colorScheme || 'standard';
    const accentColor = themeColors[scheme];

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
    } as Record<string, string>)[designSettings?.font || 'serif'] || 'font-serif';

    return (
        <div className={`min-h-[297mm] bg-white text-gray-800 flex flex-col p-12 ${fontClass}`}>

            {/* HEADER */}
            <header className="mb-8 border-b border-gray-200 pb-8">
                <h1 className="text-5xl font-normal uppercase tracking-widest text-gray-900 mb-2">{profile.name}</h1>
                <p className="text-lg text-gray-500 uppercase tracking-[0.2em]">{profile.title}</p>
            </header>

            {/* 2-COLUMN LAYOUT */}
            <div className="flex gap-12 flex-1">

                {/* LEFT COLUMN (Main - 70%) */}
                <div className="w-[70%] space-y-10">

                    {/* Executive Profile */}
                    {profile.summary && (
                        <section>
                            <h2 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: accentColor }}>
                                <User className="w-4 h-4 text-gray-400" />
                                Executive Profile
                            </h2>
                            <p className="text-sm leading-7 text-gray-600 text-justify">
                                {profile.summary}
                            </p>
                        </section>
                    )}

                    {/* Experience */}
                    <section>
                        <h2 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: accentColor }}>
                            <Layers className="w-4 h-4 text-gray-400" />
                            Experience
                        </h2>

                        <div className="space-y-8">
                            {(experience || []).map((exp, i) => (
                                <div key={i}>
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h3 className="text-lg font-bold text-gray-900">{exp.role}</h3>
                                        <span className="text-xs font-medium text-gray-500 font-sans">{exp.start_date} – {exp.end_date || 'Present'}</span>
                                    </div>

                                    <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">{exp.company} <span className="mx-1 font-normal normal-case">|</span> <span className="text-xs normal-case font-normal text-gray-400">{exp.location}</span></p>

                                    <p className="text-sm text-gray-600 leading-relaxed mb-2">{exp.description}</p>

                                    {exp.achievements && exp.achievements.length > 0 && (
                                        <ul className="space-y-1.5 mt-2">
                                            {exp.achievements.map((ach, j) => (
                                                <li key={j} className="text-sm text-gray-600 pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-gray-300">
                                                    {ach}
                                                </li>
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
                            <h2 className="text-xs font-bold uppercase tracking-widest mb-4 pt-4 border-t border-gray-100 flex items-center gap-2" style={{ color: accentColor }}>
                                <Award className="w-4 h-4 text-gray-400" />
                                Education
                            </h2>
                            <div className="grid grid-cols-2 gap-6">
                                {education.map((edu, i) => (
                                    <div key={i}>
                                        <h3 className="font-bold text-gray-900 text-sm">{edu.institution}</h3>
                                        <p className="text-xs text-gray-600 italic mt-1">{edu.degree}</p>
                                        <p className="text-[10px] text-gray-400 mt-1 font-sans">{edu.start_date} - {edu.end_date}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                </div>


                {/* RIGHT COLUMN (Sidebar - 30%) - Gray Background Optional, or just white */}
                <div className="w-[30%] space-y-10 pt-2">

                    {/* Contact */}
                    <section>
                        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 border-b border-gray-200 pb-2">Contact</h2>
                        <div className="space-y-3 text-xs text-gray-600 font-sans">
                            {profile.email && <div className="flex flex-col"><span className="font-bold text-gray-800">Email</span><span>{profile.email}</span></div>}
                            {profile.phone && <div className="flex flex-col"><span className="font-bold text-gray-800">Phone</span><span>{profile.phone}</span></div>}
                            {profile.location && <div className="flex flex-col"><span className="font-bold text-gray-800">Location</span><span>{profile.location}</span></div>}
                            {profile.linkedin && <div className="flex flex-col"><span className="font-bold text-gray-800">LinkedIN</span><span className="break-words">{profile.linkedin}</span></div>}
                        </div>
                    </section>

                    {/* Areas of Expertise */}
                    <section>
                        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 border-b border-gray-200 pb-2">Expertise</h2>
                        <div className="flex flex-wrap gap-2">
                            {[...(skills?.frameworks || []), ...(skills?.languages || [])].slice(0, 10).map(skill => (
                                <span key={skill} className="text-xs text-gray-600 border border-gray-300 px-2 py-1 uppercase tracking-wider text-[10px]">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </section>

                    {/* Projects (Sidebar for Exec) */}
                    {projects && projects.length > 0 && (
                        <section>
                            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 border-b border-gray-200 pb-2">Key Initiatives</h2>
                            <div className="space-y-4 text-sm">
                                {projects.slice(0, 3).map((proj, i) => (
                                    <div key={i}>
                                        <h3 className="font-bold text-gray-800">{proj.name}</h3>
                                        <p className="text-xs text-gray-500 mt-1 line-clamp-3">{proj.description}</p>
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
