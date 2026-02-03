'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, Trash2, X, Briefcase, Target, Eye, FileText } from 'lucide-react';

interface Notification {
    id: string;
    type: 'application' | 'interview' | 'profile' | 'system';
    title: string;
    message: string;
    time: string;
    read: boolean;
}

interface NotificationBellProps {
    notifications?: Notification[];
    onMarkAsRead?: (id: string) => void;
    onMarkAllRead?: () => void;
    onDelete?: (id: string) => void;
}

const defaultNotifications: Notification[] = [
    {
        id: '1',
        type: 'interview',
        title: 'Interview Reminder',
        message: 'You have an interview with Google tomorrow at 2:00 PM',
        time: '1 hour ago',
        read: false,
    },
    {
        id: '2',
        type: 'application',
        title: 'Application Update',
        message: 'Your application to Meta was viewed by a recruiter',
        time: '3 hours ago',
        read: false,
    },
    {
        id: '3',
        type: 'profile',
        title: 'Profile View',
        message: 'A hiring manager from Amazon viewed your profile',
        time: '1 day ago',
        read: true,
    },
];

const iconMap = {
    application: Briefcase,
    interview: Target,
    profile: Eye,
    system: FileText,
};

const colorMap = {
    application: 'text-blue-400 bg-blue-400/10',
    interview: 'text-purple-400 bg-purple-400/10',
    profile: 'text-green-400 bg-green-400/10',
    system: 'text-slate-400 bg-slate-400/10',
};

export function NotificationBell({
    notifications = defaultNotifications,
    onMarkAsRead,
    onMarkAllRead,
    onDelete,
}: NotificationBellProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [localNotifications, setLocalNotifications] = useState(notifications);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const unreadCount = localNotifications.filter(n => !n.read).length;

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleMarkAsRead = (id: string) => {
        setLocalNotifications(prev =>
            prev.map(n => (n.id === id ? { ...n, read: true } : n))
        );
        onMarkAsRead?.(id);
    };

    const handleMarkAllRead = () => {
        setLocalNotifications(prev => prev.map(n => ({ ...n, read: true })));
        onMarkAllRead?.();
    };

    const handleDelete = (id: string) => {
        setLocalNotifications(prev => prev.filter(n => n.id !== id));
        onDelete?.(id);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Bell Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 top-12 w-80 glass-card overflow-hidden z-50"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-white/10 flex items-center justify-between">
                            <h3 className="font-semibold text-white">Notifications</h3>
                            {unreadCount > 0 && (
                                <button
                                    onClick={handleMarkAllRead}
                                    className="text-xs text-primary hover:underline"
                                >
                                    Mark all as read
                                </button>
                            )}
                        </div>

                        {/* Notifications List */}
                        <div className="max-h-80 overflow-y-auto">
                            {localNotifications.length === 0 ? (
                                <div className="p-8 text-center">
                                    <Bell className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                                    <p className="text-slate-400 text-sm">No notifications</p>
                                </div>
                            ) : (
                                localNotifications.map((notification) => {
                                    const Icon = iconMap[notification.type];
                                    return (
                                        <div
                                            key={notification.id}
                                            className={`p-4 border-b border-white/5 hover:bg-white/5 transition-colors ${!notification.read ? 'bg-primary/5' : ''
                                                }`}
                                        >
                                            <div className="flex gap-3">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${colorMap[notification.type]}`}>
                                                    <Icon className="w-5 h-5" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <p className={`text-sm font-medium ${notification.read ? 'text-slate-400' : 'text-white'}`}>
                                                            {notification.title}
                                                        </p>
                                                        <button
                                                            onClick={() => handleDelete(notification.id)}
                                                            className="text-slate-500 hover:text-red-400 transition-colors"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{notification.message}</p>
                                                    <div className="flex items-center justify-between mt-2">
                                                        <span className="text-xs text-slate-500">{notification.time}</span>
                                                        {!notification.read && (
                                                            <button
                                                                onClick={() => handleMarkAsRead(notification.id)}
                                                                className="text-xs text-primary hover:underline flex items-center gap-1"
                                                            >
                                                                <Check className="w-3 h-3" />
                                                                Mark as read
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Footer */}
                        {localNotifications.length > 0 && (
                            <div className="p-3 border-t border-white/10 text-center">
                                <button className="text-sm text-primary hover:underline">
                                    View all notifications
                                </button>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
