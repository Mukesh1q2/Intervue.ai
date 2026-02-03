'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    Mail,
    MessageSquare,
    Phone,
    MapPin,
    Send,
    Loader2,
    CheckCircle,
    Building2,
    HelpCircle,
    Briefcase
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const inquiryTypes = [
    { id: 'general', label: 'General Question', icon: HelpCircle },
    { id: 'enterprise', label: 'Enterprise Sales', icon: Building2 },
    { id: 'support', label: 'Technical Support', icon: MessageSquare },
    { id: 'careers', label: 'Careers', icon: Briefcase },
];

export default function ContactPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
            <ContactContent />
        </Suspense>
    );
}

function ContactContent() {
    const searchParams = useSearchParams();
    const defaultInquiry = searchParams.get('inquiry') || 'general';

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        company: '',
        inquiryType: defaultInquiry,
        message: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        setIsSubmitting(false);
        setIsSubmitted(true);
    };

    return (
        <>
            <Header />
            <div className="min-h-screen pt-24 pb-16">
                <div className="container mx-auto px-4">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center max-w-3xl mx-auto mb-16"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                            <Mail className="w-4 h-4" />
                            Get in Touch
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
                            We'd Love to Hear From You
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            Have a question? Need help? Want to partner with us? Our team is here to help.
                        </p>
                    </motion.div>

                    <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {/* Contact Info */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="lg:col-span-1"
                        >
                            <div className="glass-card p-8 mb-6">
                                <h2 className="text-xl font-bold text-foreground mb-6">Contact Information</h2>
                                <div className="space-y-6">
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                                            <Mail className="w-5 h-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-foreground">Email</p>
                                            <a href="mailto:hello@intervue.ai" className="text-muted-foreground hover:text-primary transition-colors">
                                                hello@intervue.ai
                                            </a>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-ai/10 flex items-center justify-center flex-shrink-0">
                                            <Phone className="w-5 h-5 text-ai" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-foreground">Phone</p>
                                            <p className="text-muted-foreground">+1 (555) 123-4567</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center flex-shrink-0">
                                            <MapPin className="w-5 h-5 text-green-400" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-foreground">Office</p>
                                            <p className="text-muted-foreground">
                                                San Francisco, CA<br />
                                                Remote-first company
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="glass-card p-8">
                                <h3 className="font-semibold text-foreground mb-4">Response Times</h3>
                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-green-400" />
                                        General inquiries: 24-48 hours
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-green-400" />
                                        Enterprise: Same business day
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-green-400" />
                                        Support: Within 4 hours
                                    </li>
                                </ul>
                            </div>
                        </motion.div>

                        {/* Contact Form */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="lg:col-span-2"
                        >
                            <div className="glass-card p-8">
                                {isSubmitted ? (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="text-center py-12"
                                    >
                                        <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                                            <CheckCircle className="w-8 h-8 text-green-400" />
                                        </div>
                                        <h2 className="text-2xl font-bold text-foreground mb-2">Message Sent!</h2>
                                        <p className="text-muted-foreground mb-6">
                                            Thank you for reaching out. We'll get back to you within 24 hours.
                                        </p>
                                        <button
                                            onClick={() => {
                                                setIsSubmitted(false);
                                                setFormData({ name: '', email: '', company: '', inquiryType: 'general', message: '' });
                                            }}
                                            className="text-primary hover:underline"
                                        >
                                            Send another message
                                        </button>
                                    </motion.div>
                                ) : (
                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        {/* Inquiry Type */}
                                        <div>
                                            <label className="block text-sm font-medium text-muted-foreground mb-3">
                                                What can we help you with?
                                            </label>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                {inquiryTypes.map((type) => (
                                                    <button
                                                        key={type.id}
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, inquiryType: type.id })}
                                                        className={`p-3 rounded-xl border text-center transition-all ${formData.inquiryType === type.id
                                                            ? 'border-primary bg-primary/10 text-primary'
                                                            : 'border-border text-muted-foreground hover:border-primary/50'
                                                            }`}
                                                    >
                                                        <type.icon className="w-5 h-5 mx-auto mb-1" />
                                                        <span className="text-xs">{type.label}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Name & Email */}
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div>
                                                <label htmlFor="name" className="block text-sm font-medium text-muted-foreground mb-2">
                                                    Full Name *
                                                </label>
                                                <input
                                                    id="name"
                                                    type="text"
                                                    value={formData.name}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    required
                                                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                                                    placeholder="John Doe"
                                                />
                                            </div>
                                            <div>
                                                <label htmlFor="email" className="block text-sm font-medium text-muted-foreground mb-2">
                                                    Email *
                                                </label>
                                                <input
                                                    id="email"
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    required
                                                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                                                    placeholder="john@company.com"
                                                />
                                            </div>
                                        </div>

                                        {/* Company (optional) */}
                                        {(formData.inquiryType === 'enterprise' || formData.inquiryType === 'careers') && (
                                            <div>
                                                <label htmlFor="company" className="block text-sm font-medium text-muted-foreground mb-2">
                                                    Company
                                                </label>
                                                <input
                                                    id="company"
                                                    type="text"
                                                    value={formData.company}
                                                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                                                    placeholder="Your company name"
                                                />
                                            </div>
                                        )}

                                        {/* Message */}
                                        <div>
                                            <label htmlFor="message" className="block text-sm font-medium text-muted-foreground mb-2">
                                                Message *
                                            </label>
                                            <textarea
                                                id="message"
                                                value={formData.message}
                                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                                required
                                                rows={5}
                                                className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                                                placeholder="Tell us how we can help..."
                                            />
                                        </div>

                                        {/* Submit */}
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-ai text-white font-medium hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                        >
                                            {isSubmitting ? (
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                            ) : (
                                                <>
                                                    <Send className="w-4 h-4" />
                                                    Send Message
                                                </>
                                            )}
                                        </button>
                                    </form>
                                )}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
}
