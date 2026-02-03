import { ResumeData } from '@/lib/types';
import { Mail, Phone, MapPin, Instagram, User, Briefcase, Settings, GraduationCap, Globe, Award, Heart } from 'lucide-react';

export default function HybridTemplate({ data }: { data: ResumeData }) {
    const { profile, experience, education, skills, projects, designSettings } = data;

    // Accent colors (teal family)
    const themeColors: Record<string, string> = {
        standard: '#2596be', // Teal from reference
        blue: '#3b82f6',
        teal: '#14b8a6',
        navy: '#1e40af',
        purple: '#8b5cf6',
    };

    // Header background colors (dark)
    const headerColors: Record<string, string> = {
        standard: '#2d3e4f',
        blue: '#1e3a8a',
        teal: '#134e4a',
        navy: '#0f172a',
        purple: '#4c1d95'
    };

    const scheme = designSettings?.colorScheme || 'standard';
    const accentColor = themeColors[scheme];
    const headerColor = headerColors[scheme];

    // Font mapping with new professional fonts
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

    // Section Header with icon
    const SectionHeader = ({ icon: Icon, title }: { icon: React.ElementType; title: string }) => (
        <div className="flex items-center gap-3 mb-5">
            <div
                className="p-2 border-2 rounded-lg flex-shrink-0"
                style={{ borderColor: accentColor, color: accentColor }}
            >
                <Icon className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold uppercase tracking-wider" style={{ color: headerColor }}>
                {title}
            </h2>
        </div>
    );

    return (
        <div className={`bg-white min-h-[297mm] flex flex-col text-[11px] leading-relaxed ${fontClass}`}>

            {/* ========== HEADER SECTION (Curved Bottom) ========== */}
            <header
                className="relative text-white px-10 pt-8 pb-16 flex items-start gap-6"
                style={{
                    backgroundColor: headerColor,
                    borderRadius: '0 0 0 80px' // Curved bottom-left
                }}
            >
                {/* Circular Photo with white border */}
                {designSettings?.showPhoto !== false && (
                    <div className="w-28 h-28 rounded-full flex-shrink-0 flex items-center justify-center bg-gray-200 border-4 border-white shadow-lg overflow-hidden">
                        {profile.photoUrl ? (
                            <div
                                className="w-full h-full bg-cover bg-center bg-no-repeat"
                                style={{ backgroundImage: `url(${profile.photoUrl})` }}
                                role="img"
                                aria-label={profile.name}
                            />
                        ) : (
                            <User className="w-14 h-14 text-gray-400" />
                        )}
                    </div>
                )}

                {/* Name, Title, Summary */}
                <div className="flex-1 pt-2">
                    <h1 className="text-3xl font-bold tracking-tight mb-1">{profile.name}</h1>
                    <p className="text-lg font-medium mb-4" style={{ color: accentColor }}>
                        {profile.title}
                    </p>
                    {profile.summary && (
                        <p className="text-[10.5px] text-gray-300 leading-[1.7] max-w-xl">
                            {profile.summary}
                        </p>
                    )}
                </div>
            </header>

            {/* ========== CONTACT BAR ========== */}
            <div
                className="mx-10 -mt-6 rounded-lg text-white px-6 py-3.5 flex justify-between items-center text-[10.5px] relative z-10 shadow-md"
                style={{ backgroundColor: accentColor }}
            >
                {profile.email && (
                    <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 opacity-80" />
                        <span>{profile.email}</span>
                    </div>
                )}
                {profile.phone && (
                    <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 opacity-80" />
                        <span>{profile.phone}</span>
                    </div>
                )}
                {profile.location && (
                    <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 opacity-80" />
                        <span>{profile.location}</span>
                    </div>
                )}
                {profile.linkedin && (
                    <div className="flex items-center gap-2">
                        <Instagram className="w-4 h-4 opacity-80" />
                        <span>{profile.linkedin}</span>
                    </div>
                )}
            </div>

            {/* ========== MAIN CONTENT - 2 COLUMNS ========== */}
            <div className="flex flex-1">

                {/* ===== LEFT COLUMN (60%) ===== */}
                <div className="w-[60%] p-8 space-y-8">

                    {/* WORK EXPERIENCE */}
                    <section>
                        <SectionHeader icon={Briefcase} title="Work Experience" />
                        <div className="space-y-6">
                            {(experience || []).map((exp, i) => (
                                <div key={i}>
                                    <h3 className="font-bold text-[13px]" style={{ color: headerColor }}>
                                        {exp.role}
                                    </h3>
                                    <p className="text-gray-600 font-medium mt-0.5">{exp.company}</p>
                                    <p className="text-[10px] mt-1" style={{ color: accentColor }}>
                                        {exp.start_date} - {exp.end_date || 'Present'}
                                    </p>

                                    {/* Achievements with teal bullet dots */}
                                    {exp.achievements && exp.achievements.length > 0 && (
                                        <ul className="mt-3 space-y-2">
                                            {exp.achievements.map((ach, j) => (
                                                <li key={j} className="flex items-start gap-2 text-gray-600">
                                                    <span
                                                        className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                                                        style={{ backgroundColor: accentColor }}
                                                    />
                                                    <span>{ach}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* PROJECTS */}
                    {projects && projects.length > 0 && (
                        <section>
                            <SectionHeader icon={Award} title="Key Projects" />
                            <div className="space-y-5">
                                {projects.map((proj, i) => (
                                    <div key={i}>
                                        <h3 className="font-bold text-[12px]" style={{ color: headerColor }}>
                                            {proj.name}
                                        </h3>
                                        <p className="text-gray-600 mt-0.5">
                                            {proj.role || 'Project Lead'}
                                        </p>
                                        <p className="text-[10px] mt-1" style={{ color: accentColor }}>
                                            {proj.tech_stack?.[0] || 'Professional Development'}
                                        </p>
                                        <p className="text-gray-500 text-[10px] italic mt-1">
                                            {proj.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>

                {/* ===== RIGHT COLUMN (40%) with Gray Background ===== */}
                <div className="w-[40%] bg-gray-50 p-8 space-y-7">

                    {/* HARD SKILLS (List with underlines) */}
                    <section>
                        <SectionHeader icon={Settings} title="Hard Skills" />
                        <div className="space-y-2">
                            {[
                                ...(skills?.frameworks || [])
                            ].slice(0, 10).map((skill, i) => (
                                <div
                                    key={i}
                                    className="text-gray-700 pb-1.5 border-b border-gray-200"
                                >
                                    {skill}
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* SOFT SKILLS (Colored Pills) */}
                    {(skills?.tools || []).length > 0 && (
                        <section>
                            <SectionHeader icon={Heart} title="Soft Skills & Tools" />
                            <div className="flex flex-wrap gap-2">
                                {(skills?.tools || []).map((skill, i) => (
                                    <span
                                        key={i}
                                        className="px-3 py-1.5 rounded-md text-[10px] font-medium text-white"
                                        style={{ backgroundColor: accentColor }}
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* EDUCATION */}
                    {education && education.length > 0 && (
                        <section>
                            <SectionHeader icon={GraduationCap} title="Education" />
                            <div className="space-y-4">
                                {education.map((edu, i) => (
                                    <div key={i}>
                                        <h3 className="font-bold text-[12px]" style={{ color: headerColor }}>
                                            {edu.degree} {edu.field && `in ${edu.field}`}
                                        </h3>
                                        <p className="text-gray-600 mt-0.5">{edu.institution}</p>
                                        <p className="text-[10px] mt-1" style={{ color: accentColor }}>
                                            {edu.start_date && `${edu.start_date} - `}{edu.end_date}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* LANGUAGES */}
                    {(skills?.languages || []).length > 0 && (
                        <section>
                            <SectionHeader icon={Globe} title="Languages" />
                            <div className="space-y-2.5">
                                {(skills?.languages || []).map((lang, i) => (
                                    <div key={i}>
                                        <p className="font-medium text-gray-700">{lang}</p>
                                        {/* Optional: Add proficiency if available in data, currently static placeholder or remove */}
                                        {/* <p className="text-[9px] italic" style={{ color: accentColor }}>Native or Bilingual Proficiency</p> */}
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
