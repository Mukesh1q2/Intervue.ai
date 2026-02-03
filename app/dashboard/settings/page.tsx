'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    User,
    Bell,
    Shield,
    Palette,
    Link as LinkIcon,
    CreditCard,
    Trash2,
    Loader2,
    ChevronRight,
    Check,
    Moon,
    Sun,
    Monitor
} from 'lucide-react';
import Header from '@/components/layout/Header';
import { useTheme } from 'next-themes';

export default function SettingsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [activeSection, setActiveSection] = useState('account');

    useEffect(() => {
        setMounted(true);
        if (status === 'unauthenticated') {
            router.push('/login?callbackUrl=/settings');
        }
    }, [status, router]);

    if (status === 'loading' || !mounted) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!session) {
        return null;
    }

    const sections = [
        { id: 'account', label: 'Account', icon: User },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'privacy', label: 'Privacy', icon: Shield },
        { id: 'appearance', label: 'Appearance', icon: Palette },
        { id: 'integrations', label: 'Integrations', icon: LinkIcon },
        { id: 'billing', label: 'Billing', icon: CreditCard },
    ];

    const renderContent = () => {
        switch (activeSection) {
            case 'account':
                return (
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-lg font-semibold text-white mb-4">Account Details</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-2">Email</label>
                                    <input
                                        type="email"
                                        value={session.user?.email || ''}
                                        disabled
                                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/50 cursor-not-allowed"
                                    />
                                    <p className="text-xs text-slate-500 mt-1">Email cannot be changed</p>
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-2">Full Name</label>
                                    <input
                                        type="text"
                                        defaultValue={session.user?.name || ''}
                                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-white/10 pt-6">
                            <h3 className="text-lg font-semibold text-white mb-4">Password</h3>
                            <button className="px-4 py-2 rounded-xl border border-white/10 text-white hover:bg-white/5 transition-colors">
                                Change Password
                            </button>
                        </div>

                        <div className="border-t border-white/10 pt-6">
                            <h3 className="text-lg font-semibold text-red-400 mb-2">Danger Zone</h3>
                            <p className="text-sm text-slate-400 mb-4">
                                Once you delete your account, there is no going back. Please be certain.
                            </p>
                            <button className="px-4 py-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors flex items-center gap-2">
                                <Trash2 className="w-4 h-4" />
                                Delete Account
                            </button>
                        </div>
                    </div>
                );

            case 'notifications':
                return (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-white mb-4">Email Notifications</h3>
                        {[
                            { label: 'Job alerts', description: 'Get notified about new matching jobs' },
                            { label: 'Application updates', description: 'Updates on your job applications' },
                            { label: 'Interview reminders', description: 'Reminders for scheduled interviews' },
                            { label: 'Weekly digest', description: 'Weekly summary of your activity' },
                            { label: 'Product updates', description: 'New features and improvements' },
                        ].map((item) => (
                            <div key={item.label} className="flex items-center justify-between py-3 border-b border-white/10 last:border-0">
                                <div>
                                    <p className="text-white font-medium">{item.label}</p>
                                    <p className="text-sm text-slate-400">{item.description}</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" className="sr-only peer" defaultChecked />
                                    <div className="w-11 h-6 bg-slate-700 rounded-full peer peer-checked:bg-primary after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full" />
                                </label>
                            </div>
                        ))}
                    </div>
                );

            case 'appearance':
                return (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-white mb-4">Theme</h3>
                        <div className="grid grid-cols-3 gap-4">
                            {[
                                { id: 'light', label: 'Light', icon: Sun },
                                { id: 'dark', label: 'Dark', icon: Moon },
                                { id: 'system', label: 'System', icon: Monitor },
                            ].map((option) => (
                                <button
                                    key={option.id}
                                    onClick={() => setTheme(option.id)}
                                    className={`p-4 rounded-xl border transition-all ${theme === option.id
                                            ? 'border-primary bg-primary/10 text-primary'
                                            : 'border-white/10 text-slate-400 hover:border-white/20'
                                        }`}
                                >
                                    <option.icon className="w-6 h-6 mx-auto mb-2" />
                                    <span className="text-sm font-medium">{option.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                );

            case 'privacy':
                return (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-white mb-4">Privacy Settings</h3>
                        {[
                            { label: 'Profile visibility', description: 'Make your profile visible to recruiters' },
                            { label: 'Show activity status', description: 'Let others see when you\'re online' },
                            { label: 'Allow analytics', description: 'Help us improve by sharing usage data' },
                        ].map((item) => (
                            <div key={item.label} className="flex items-center justify-between py-3 border-b border-white/10 last:border-0">
                                <div>
                                    <p className="text-white font-medium">{item.label}</p>
                                    <p className="text-sm text-slate-400">{item.description}</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" className="sr-only peer" defaultChecked />
                                    <div className="w-11 h-6 bg-slate-700 rounded-full peer peer-checked:bg-primary after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full" />
                                </label>
                            </div>
                        ))}
                    </div>
                );

            case 'integrations':
                return (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-white mb-4">Connected Accounts</h3>
                        {[
                            { name: 'Google', connected: !!session.user?.email, icon: '🔵' },
                            { name: 'LinkedIn', connected: false, icon: '🔗' },
                            { name: 'GitHub', connected: false, icon: '⚫' },
                        ].map((integration) => (
                            <div key={integration.name} className="flex items-center justify-between p-4 rounded-xl border border-white/10">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">{integration.icon}</span>
                                    <div>
                                        <p className="text-white font-medium">{integration.name}</p>
                                        <p className="text-sm text-slate-400">
                                            {integration.connected ? 'Connected' : 'Not connected'}
                                        </p>
                                    </div>
                                </div>
                                <button className={`px-4 py-2 rounded-lg text-sm transition-colors ${integration.connected
                                        ? 'text-red-400 hover:bg-red-500/10'
                                        : 'text-primary border border-primary/30 hover:bg-primary/10'
                                    }`}>
                                    {integration.connected ? 'Disconnect' : 'Connect'}
                                </button>
                            </div>
                        ))}
                    </div>
                );

            case 'billing':
                return (
                    <div className="space-y-6">
                        <div className="p-6 rounded-xl bg-gradient-to-r from-primary/10 to-ai/10 border border-primary/20">
                            <h3 className="text-lg font-semibold text-white mb-2">Free Plan</h3>
                            <p className="text-slate-400 mb-4">You're currently on the free plan.</p>
                            <button className="px-6 py-2.5 bg-gradient-to-r from-primary to-ai text-white rounded-xl hover:opacity-90 transition-all">
                                Upgrade to Pro
                            </button>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-white mb-4">Billing History</h3>
                            <p className="text-slate-400 text-center py-8">No billing history</p>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <>
            <Header />
            <div className="container mx-auto px-4 pt-24 pb-12">
                <div className="max-w-5xl mx-auto">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-2xl font-bold text-white mb-8"
                    >
                        Settings
                    </motion.h1>

                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Sidebar */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="md:w-64 flex-shrink-0"
                        >
                            <nav className="glass-card p-2">
                                {sections.map((section) => (
                                    <button
                                        key={section.id}
                                        onClick={() => setActiveSection(section.id)}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors ${activeSection === section.id
                                                ? 'text-primary bg-primary/10'
                                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                                            }`}
                                    >
                                        <section.icon className="w-5 h-5" />
                                        <span className="font-medium">{section.label}</span>
                                        {activeSection === section.id && (
                                            <ChevronRight className="w-4 h-4 ml-auto" />
                                        )}
                                    </button>
                                ))}
                            </nav>
                        </motion.div>

                        {/* Content */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex-1 glass-card p-6"
                        >
                            {renderContent()}
                        </motion.div>
                    </div>
                </div>
            </div>
        </>
    );
}
