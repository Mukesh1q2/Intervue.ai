'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    Briefcase,
    FileText,
    Monitor, // For Practice/Sim
    Code2,
    BookOpen,
    UserCircle,
    Settings,
    BarChart3,
    ChevronRight,
    ChevronLeft,
    LogOut,
    Sparkles,
    Target,
    Menu,
    X,
    Laptop,
    GraduationCap,
    Video
} from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import { useUIStore } from '@/lib/store';

// Sidebar Items Configuration
const SIDEBAR_ITEMS = [
    {
        section: "Overview",
        items: [
            { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
        ]
    },
    {
        section: "Career Tools",
        items: [
            { icon: Briefcase, label: "Job Discovery", href: "/dashboard/jobs" },
            { icon: FileText, label: "Resume Studio", href: "/dashboard/resume" },
        ]
    },
    {
        section: "Interview Prep",
        items: [
            {
                icon: Target,
                label: "Practice Hub",
                href: "/dashboard/simulation",
                submenu: [
                    { label: "Practice Mode", href: "/dashboard/simulation?mode=practice", icon: Laptop },
                    { label: "Mock Interview", href: "/dashboard/interview", icon: Video },
                ]
            },
            { icon: Code2, label: "LeetCode Mode", href: "/dashboard/practice/leetcode" },
        ]
    },
    {
        section: "Account",
        items: [
            { icon: UserCircle, label: "Profile", href: "/dashboard/profile" },
            { icon: Settings, label: "Settings", href: "/dashboard/settings" },
        ]
    }
];

export default function Sidebar() {
    const { sidebar_open, setSidebarOpen, toggleSidebar } = useUIStore();
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const pathname = usePathname();
    const { data: session } = useSession();

    // Auto-collapse on mobile/small screens logic can go here if needed
    const isCollapsed = !sidebar_open;

    return (
        <>
            {/* Mobile Overlay */}
            <AnimatePresence>
                {isMobileOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMobileOpen(false)}
                        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Mobile Toggle Button */}
            <button
                onClick={() => setIsMobileOpen(true)}
                className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-card border border-border lg:hidden shadow-md"
            >
                <Menu className="w-5 h-5 text-foreground" />
            </button>

            {/* Sidebar Container */}
            <motion.aside
                className={`fixed top-0 left-0 z-40 h-screen bg-card border-r border-border shadow-xl transition-all duration-300 flex flex-col
                    ${isCollapsed ? 'w-20' : 'w-72'}
                    ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                `}
            >
                {/* Header / Logo */}
                <div className="h-16 flex items-center justify-between px-4 border-b border-border bg-card/50 backdrop-blur-sm">
                    <Link href="/dashboard" className="flex items-center gap-2 overflow-hidden">
                        <div className="min-w-[36px] h-9 rounded-xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center shadow-lg shadow-primary/20">
                            <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        {!isCollapsed && (
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="font-bold text-lg text-foreground whitespace-nowrap"
                            >
                                Intervue AI
                            </motion.span>
                        )}
                    </Link>

                    {/* Desktop Collapse Toggle */}
                    <button
                        onClick={toggleSidebar}
                        className="hidden lg:flex p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
                    >
                        {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                    </button>

                    {/* Mobile Close */}
                    <button
                        onClick={() => setIsMobileOpen(false)}
                        className="lg:hidden p-1 rounded-lg hover:bg-muted"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation Items */}
                <div className="flex-1 overflow-y-auto py-6 px-3 space-y-6 scrollbar-thin scrollbar-thumb-border">
                    {SIDEBAR_ITEMS.map((section, idx) => (
                        <div key={idx} className="space-y-1">
                            {!isCollapsed && (
                                <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                                    {section.section}
                                </h3>
                            )}

                            {section.items.map((item) => {
                                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setIsMobileOpen(false)}
                                        className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative overflow-hidden
                                            ${isActive
                                                ? 'bg-primary/10 text-primary font-medium shadow-sm'
                                                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                                            }
                                        `}
                                    >
                                        <div className={`relative z-10 flex items-center gap-3 ${isCollapsed ? 'justify-center w-full' : ''}`}>
                                            <item.icon className={`w-5 h-5 transition-colors ${isActive ? 'text-primary' : 'group-hover:text-foreground'}`} />
                                            {!isCollapsed && <span>{item.label}</span>}
                                        </div>

                                        {/* Active Indicator Bar */}
                                        {isActive && !isCollapsed && (
                                            <motion.div
                                                layoutId="activeTab"
                                                className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-l-xl"
                                            />
                                        )}

                                        {/* Tooltip for Collapsed State */}
                                        {isCollapsed && (
                                            <div className="absolute left-full ml-4 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
                                                {item.label}
                                            </div>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </div>

                {/* User Profile / Footer */}
                <div className="p-4 border-t border-border bg-muted/5">
                    <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
                        <div className="w-9 h-9 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 overflow-hidden shadow-sm flex-shrink-0">
                            {/* Avatar Fallback or Image */}
                            {session?.user?.image ? (
                                <img src={session.user.image} alt="User" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
                                    {session?.user?.name?.[0] || 'U'}
                                </div>
                            )}
                        </div>

                        {!isCollapsed && (
                            <div className="flex-1 overflow-hidden">
                                <p className="text-sm font-medium text-foreground truncate">
                                    {session?.user?.name || 'User'}
                                </p>
                                <p className="text-xs text-muted-foreground truncate">
                                    {session?.user?.email || 'user@example.com'}
                                </p>
                            </div>
                        )}

                        {!isCollapsed && (
                            <button
                                onClick={() => signOut()}
                                className="p-2 rounded-lg hover:bg-red-500/10 hover:text-red-500 text-muted-foreground transition-colors"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>
            </motion.aside>
        </>
    );
}
