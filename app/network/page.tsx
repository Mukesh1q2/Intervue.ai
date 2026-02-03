'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users,
    Search,
    Plus,
    MoreVertical,
    Mail,
    Linkedin,
    Calendar,
    MessageSquare,
    Trash2,
    Edit2,
    CheckCircle2,
    Clock,
    X,
    Sparkles,
    Copy,
    Share2
} from 'lucide-react';
import { toast } from 'sonner';

// Types
interface Contact {
    id: string;
    name: string;
    role: string | null;
    company: string | null;
    status: 'TO_CONTACT' | 'CONTACTED' | 'MEETING_BOOKED' | 'FOLLOW_UP' | 'CLOSED';
    lastContacted: string | null;
    notes: string | null;
    createdAt: string;
}

const STATUS_CONFIG = {
    'TO_CONTACT': { label: 'To Contact', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
    'CONTACTED': { label: 'Contacted', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
    'MEETING_BOOKED': { label: 'Meeting Booked', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
    'FOLLOW_UP': { label: 'Follow Up', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
    'CLOSED': { label: 'Closed', color: 'bg-green-500/20 text-green-400 border-green-500/30' }
};

export default function NetworkPage() {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
    const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch Contacts
    const fetchContacts = async () => {
        try {
            const res = await fetch('/api/network');
            if (res.status === 401) {
                window.location.href = '/api/auth/signin'; // Redirect to login
                return;
            }
            if (!res.ok) throw new Error('Failed to fetch contacts');
            const data = await res.json();
            setContacts(data);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load network');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchContacts();
    }, []);

    // Handlers
    const handleAddContact = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const data = {
            name: formData.get('name'),
            role: formData.get('role'),
            company: formData.get('company'),
            status: formData.get('status'),
            notes: formData.get('notes'),
        };

        try {
            const res = await fetch('/api/network', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!res.ok) throw new Error('Failed to add contact');

            toast.success('Contact added to network');
            setIsAddModalOpen(false);
            fetchContacts();
        } catch (error) {
            toast.error('Failed to add contact');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to remove this connection?')) return;

        // Optimistic update
        const previousContacts = [...contacts];
        setContacts(contacts.filter(c => c.id !== id));

        try {
            const res = await fetch(`/api/network/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete');
            toast.success('Connection removed');
        } catch (error) {
            setContacts(previousContacts);
            toast.error('Failed to remove connection');
        }
    };

    const filteredContacts = contacts.filter(contact =>
        contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.role?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30 transition-colors duration-300">
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-md border-b border-border/40">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Share2 className="w-5 h-5 text-primary" />
                        </div>
                        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-ai-accent">
                            Connector
                        </h1>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 pt-24 pb-12">
                {/* Stats & Actions */}
                <div className="flex flex-col md:flex-row gap-6 mb-8 justify-between items-end">
                    <div>
                        <h2 className="text-3xl font-bold text-foreground mb-2">Network CRM</h2>
                        <p className="text-muted-foreground">Manage your professional relationships and outreach.</p>
                    </div>
                    <div className="flex gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search network..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9 pr-4 py-2 bg-background/50 border border-border/50 rounded-lg text-sm text-foreground focus:outline-none focus:border-primary/50 w-64"
                            />
                        </div>
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-primary-foreground rounded-lg transition-colors font-medium text-sm"
                        >
                            <Plus className="w-4 h-4" />
                            Add Contact
                        </button>
                    </div>
                </div>

                {/* Content */}
                {isLoading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                    </div>
                ) : filteredContacts.length === 0 ? (
                    <div className="text-center py-20 border border-dashed border-border/50 rounded-xl bg-card/50">
                        <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-foreground mb-2">Grow Your Network</h3>
                        <p className="text-muted-foreground max-w-md mx-auto mb-6">
                            Start adding professional contacts to track your networking journey and unlock new opportunities.
                        </p>
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Add First Contact
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <AnimatePresence>
                            {filteredContacts.map((contact) => (
                                <ContactCard
                                    key={contact.id}
                                    contact={contact}
                                    onDelete={handleDelete}
                                    onGenerate={() => {
                                        setSelectedContact(contact);
                                        setIsGenerateModalOpen(true);
                                    }}
                                />
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </main>

            {/* Add Contact Modal */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <Modal onClose={() => setIsAddModalOpen(false)} title="Add New Contact">
                        <form onSubmit={handleAddContact} className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">Name</label>
                                <input name="name" required className="w-full bg-secondary/50 border border-border/50 rounded-lg px-3 py-2 text-foreground focus:border-primary/50 outline-none" placeholder="e.g. Sarah Jenkins" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">Role</label>
                                    <input name="role" className="w-full bg-secondary/50 border border-border/50 rounded-lg px-3 py-2 text-foreground focus:border-primary/50 outline-none" placeholder="e.g. Senior Recruiter" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">Company</label>
                                    <input name="company" className="w-full bg-secondary/50 border border-border/50 rounded-lg px-3 py-2 text-foreground focus:border-primary/50 outline-none" placeholder="e.g. Google" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">Status</label>
                                <select name="status" className="w-full bg-secondary/50 border border-border/50 rounded-lg px-3 py-2 text-foreground focus:border-primary/50 outline-none">
                                    {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                                        <option key={key} value={key}>{config.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">Notes</label>
                                <textarea name="notes" rows={3} className="w-full bg-secondary/50 border border-border/50 rounded-lg px-3 py-2 text-foreground focus:border-primary/50 outline-none resize-none" placeholder="Met at TechCrunch Disrupt..." />
                            </div>
                            <div className="flex justify-end pt-4">
                                <button type="submit" className="px-4 py-2 bg-white text-black font-medium rounded-lg hover:bg-slate-200 transition-colors">
                                    Add Contact
                                </button>
                            </div>
                        </form>
                    </Modal>
                )}
            </AnimatePresence>

            {/* Message Generator Modal */}
            <AnimatePresence>
                {isGenerateModalOpen && selectedContact && (
                    <MessageGeneratorModal
                        contact={selectedContact}
                        onClose={() => setIsGenerateModalOpen(false)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

function ContactCard({ contact, onDelete, onGenerate }: { contact: Contact, onDelete: (id: string) => void, onGenerate: () => void }) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            whileHover={{ y: -2 }}
            className="group bg-card/40 border border-border/50 hover:border-primary/30 rounded-xl p-5 transition-all"
        >
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary font-bold border border-border/50">
                        {contact.name.charAt(0)}
                    </div>
                    <div>
                        <h3 className="font-semibold text-foreground leading-tight">{contact.name}</h3>
                        <p className="text-sm text-muted-foreground">{contact.role || 'No Role'} {contact.company && `@ ${contact.company}`}</p>
                    </div>
                </div>
                <div className="relative">
                    <button
                        onClick={() => onDelete(contact.id)}
                        className="text-slate-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="mb-4">
                <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium border ${STATUS_CONFIG[contact.status].color}`}>
                    {STATUS_CONFIG[contact.status].label}
                </span>
            </div>

            {contact.notes && (
                <p className="text-sm text-slate-500 line-clamp-2 mb-4 h-10">
                    {contact.notes}
                </p>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-white/5">
                <div className="text-xs text-slate-600 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Added {new Date(contact.createdAt).toLocaleDateString()}
                </div>
                <button
                    onClick={onGenerate}
                    className="flex items-center gap-1.5 text-xs font-medium text-purple-400 hover:text-purple-300 transition-colors"
                >
                    <Sparkles className="w-3 h-3" />
                    Generate Msg
                </button>
            </div>
        </motion.div>
    );
}

function Modal({ children, onClose, title }: { children: React.ReactNode, onClose: () => void, title: string }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-card border border-border/50 rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
            >
                <div className="flex items-center justify-between p-4 border-b border-border/50">
                    <h3 className="font-semibold text-foreground">{title}</h3>
                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="p-4">
                    {children}
                </div>
            </motion.div>
        </div>
    );
}

function MessageGeneratorModal({ contact, onClose }: { contact: Contact, onClose: () => void }) {
    const [templateType, setTemplateType] = useState('linkedin_connect');
    const [message, setMessage] = useState('');

    useEffect(() => {
        // Simple template generation logic
        let generated = '';
        if (templateType === 'linkedin_connect') {
            generated = `Hi ${contact.name.split(' ')[0]},\n\nI noticed you work as a ${contact.role} at ${contact.company}. I'm currently expanding my network in the industry and would love to connect to follow your work.\n\nBest,\n[Your Name]`;
        } else if (templateType === 'cold_email') {
            generated = `Subject: Application for [Role] / Question for ${contact.name}\n\nHi ${contact.name},\n\nI hope you're having a great week.\n\nI've been following ${contact.company}'s work on [Specific Project] and I'm very impressed by the team's direction. Given your role as ${contact.role}, I wanted to reach out regarding...\n\nLooking forward to hearing from you,\n[Your Name]`;
        } else if (templateType === 'follow_up') {
            generated = `Hi ${contact.name},\n\nI wanted to follow up on our previous conversation regarding [Topic]. Do you have any updates?\n\nThanks,\n[Your Name]`;
        }
        setMessage(generated);
    }, [templateType, contact]);

    return (
        <Modal onClose={onClose} title={`Outreach for ${contact.name}`}>
            <div className="space-y-4">
                <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">Template Type</label>
                    <select
                        value={templateType}
                        onChange={(e) => setTemplateType(e.target.value)}
                        className="w-full bg-secondary/50 border border-border/50 rounded-lg px-3 py-2 text-foreground focus:border-primary/50 outline-none"
                    >
                        <option value="linkedin_connect">LinkedIn Connection</option>
                        <option value="cold_email">Cold Email</option>
                        <option value="follow_up">Follow Up</option>
                    </select>
                </div>

                <div className="relative">
                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={8}
                        className="w-full bg-[#1A1A1A] dark:bg-[#1A1A1A] bg-slate-50 border border-border/50 rounded-lg p-3 text-sm text-foreground focus:border-primary/50 outline-none resize-none font-mono"
                    />
                    <button
                        onClick={() => {
                            navigator.clipboard.writeText(message);
                            toast.success('Message copied to clipboard');
                        }}
                        className="absolute top-2 right-2 p-1.5 text-muted-foreground hover:text-foreground bg-secondary/50 rounded hover:bg-secondary transition-colors"
                        title="Copy to Clipboard"
                    >
                        <Copy className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex justify-end gap-2 text-xs text-muted-foreground">
                    <span>* Customize before sending</span>
                </div>
            </div>
        </Modal>
    );
}
