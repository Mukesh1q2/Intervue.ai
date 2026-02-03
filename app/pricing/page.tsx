'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    Check,
    X,
    Sparkles,
    Zap,
    Building2,
    Crown,
    ArrowRight,
    HelpCircle,
    ChevronDown
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const plans = [
    {
        name: 'Free',
        description: 'Perfect for getting started',
        price: { monthly: 0, yearly: 0 },
        icon: Sparkles,
        color: 'from-slate-500 to-slate-600',
        features: [
            { name: '5 AI mock interviews/month', included: true },
            { name: 'Basic resume builder', included: true },
            { name: 'Job board access', included: true },
            { name: 'Basic analytics', included: true },
            { name: 'Community support', included: true },
            { name: 'Unlimited interviews', included: false },
            { name: 'Advanced AI feedback', included: false },
            { name: 'Resume templates (5+)', included: false },
            { name: 'Priority support', included: false },
            { name: 'API access', included: false },
        ],
        cta: 'Get Started Free',
        href: '/signup',
        popular: false,
    },
    {
        name: 'Pro',
        description: 'For serious job seekers',
        price: { monthly: 19, yearly: 190 },
        icon: Zap,
        color: 'from-primary to-ai',
        features: [
            { name: 'Unlimited AI mock interviews', included: true },
            { name: 'Advanced resume builder', included: true },
            { name: 'Job board access', included: true },
            { name: 'Advanced analytics', included: true },
            { name: 'Email support', included: true },
            { name: 'Unlimited interviews', included: true },
            { name: 'Advanced AI feedback', included: true },
            { name: 'Resume templates (20+)', included: true },
            { name: 'Priority support', included: false },
            { name: 'API access', included: false },
        ],
        cta: 'Start Pro Trial',
        href: '/signup?plan=pro',
        popular: true,
    },
    {
        name: 'Enterprise',
        description: 'For teams and organizations',
        price: { monthly: 'Custom', yearly: 'Custom' },
        icon: Building2,
        color: 'from-purple-500 to-indigo-600',
        features: [
            { name: 'Everything in Pro', included: true },
            { name: 'Custom integrations', included: true },
            { name: 'Dedicated account manager', included: true },
            { name: 'Custom AI training', included: true },
            { name: 'SLA guarantee', included: true },
            { name: 'Unlimited team members', included: true },
            { name: 'White-label option', included: true },
            { name: 'Custom resume templates', included: true },
            { name: 'Priority 24/7 support', included: true },
            { name: 'Full API access', included: true },
        ],
        cta: 'Contact Sales',
        href: '/contact?inquiry=enterprise',
        popular: false,
    },
];

const faqs = [
    {
        question: 'Can I cancel my subscription anytime?',
        answer: 'Yes, you can cancel your subscription at any time. If you cancel, you\'ll continue to have access until the end of your billing period.',
    },
    {
        question: 'What payment methods do you accept?',
        answer: 'We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and bank transfers for Enterprise plans.',
    },
    {
        question: 'Is there a free trial for Pro?',
        answer: 'Yes! Pro comes with a 14-day free trial. No credit card required. You can explore all Pro features before deciding.',
    },
    {
        question: 'What happens to my data if I downgrade?',
        answer: 'Your data is always safe. If you downgrade, you\'ll still have access to view your history, but some features may be limited.',
    },
    {
        question: 'Do you offer student discounts?',
        answer: 'Yes! Students with a valid .edu email get 50% off Pro plans. Contact us with your student email to get started.',
    },
    {
        question: 'Can I upgrade or downgrade at any time?',
        answer: 'Absolutely. You can change your plan anytime. When upgrading, you\'ll be prorated. When downgrading, changes take effect at the next billing cycle.',
    },
];

export default function PricingPage() {
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
    const [openFaq, setOpenFaq] = useState<number | null>(null);

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            <Header />
            <div className="pt-32 pb-16">
                <div className="container mx-auto px-4">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center max-w-3xl mx-auto mb-16"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                            <Crown className="w-4 h-4" />
                            Simple, transparent pricing
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
                            Choose Your Career Acceleration Plan
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            Start free, upgrade when you're ready. No hidden fees, cancel anytime.
                        </p>

                        {/* Billing Toggle */}
                        <div className="flex items-center justify-center gap-4 mt-8">
                            <span className={`text-sm ${billingCycle === 'monthly' ? 'text-foreground' : 'text-muted-foreground'}`}>
                                Monthly
                            </span>
                            <button
                                onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
                                className="relative w-14 h-7 bg-muted rounded-full transition-colors border border-border"
                            >
                                <div className={`absolute top-1 w-5 h-5 bg-primary rounded-full transition-all ${billingCycle === 'yearly' ? 'left-8' : 'left-1'
                                    }`} />
                            </button>
                            <span className={`text-sm ${billingCycle === 'yearly' ? 'text-foreground' : 'text-muted-foreground'}`}>
                                Yearly
                                <span className="ml-1 text-xs text-green-500">(Save 17%)</span>
                            </span>
                        </div>
                    </motion.div>

                    {/* Pricing Cards */}
                    <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-24">
                        {plans.map((plan, index) => (
                            <motion.div
                                key={plan.name}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className={`relative bg-card border border-border rounded-xl p-8 shadow-sm ${plan.popular ? 'border-primary ring-2 ring-primary/20' : ''
                                    }`}
                            >
                                {plan.popular && (
                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-primary to-ai text-white text-xs font-bold rounded-full">
                                        MOST POPULAR
                                    </div>
                                )}

                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center mb-4`}>
                                    <plan.icon className="w-6 h-6 text-white" />
                                </div>

                                <h3 className="text-xl font-bold text-foreground mb-1">{plan.name}</h3>
                                <p className="text-muted-foreground text-sm mb-4">{plan.description}</p>

                                <div className="mb-6">
                                    {typeof plan.price.monthly === 'number' ? (
                                        <>
                                            <span className="text-4xl font-bold text-foreground">
                                                ${billingCycle === 'monthly' ? plan.price.monthly : Math.round((plan.price.yearly as number) / 12)}
                                            </span>
                                            <span className="text-muted-foreground">/month</span>
                                            {billingCycle === 'yearly' && typeof plan.price.yearly === 'number' && plan.price.yearly > 0 && (
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    Billed ${plan.price.yearly}/year
                                                </p>
                                            )}
                                        </>
                                    ) : (
                                        <span className="text-4xl font-bold text-foreground">Custom</span>
                                    )}
                                </div>

                                <Link
                                    href={plan.href}
                                    className={`w-full py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 mb-6 ${plan.popular
                                        ? 'bg-gradient-to-r from-primary to-ai text-white hover:opacity-90'
                                        : 'bg-secondary text-foreground border border-input hover:bg-secondary/80'
                                        }`}
                                >
                                    {plan.cta}
                                    <ArrowRight className="w-4 h-4" />
                                </Link>

                                <ul className="space-y-3">
                                    {plan.features.map((feature) => (
                                        <li key={feature.name} className="flex items-start gap-3">
                                            {feature.included ? (
                                                <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                            ) : (
                                                <X className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                                            )}
                                            <span className={feature.included ? 'text-foreground' : 'text-muted-foreground'}>
                                                {feature.name}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>
                        ))}
                    </div>

                    {/* FAQ Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-3xl mx-auto"
                    >
                        <div className="text-center mb-12">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ai/10 text-ai text-sm font-medium mb-4">
                                <HelpCircle className="w-4 h-4" />
                                FAQ
                            </div>
                            <h2 className="text-3xl font-bold text-foreground">Frequently Asked Questions</h2>
                        </div>

                        <div className="space-y-4">
                            {faqs.map((faq, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="bg-card border border-border rounded-xl overflow-hidden"
                                >
                                    <button
                                        onClick={() => setOpenFaq(openFaq === index ? null : index)}
                                        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-muted/50 transition-colors"
                                    >
                                        <span className="font-medium text-foreground">{faq.question}</span>
                                        <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${openFaq === index ? 'rotate-180' : ''
                                            }`} />
                                    </button>
                                    {openFaq === index && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            className="px-6 pb-4 bg-muted/20"
                                        >
                                            <p className="text-muted-foreground">{faq.answer}</p>
                                        </motion.div>
                                    )}
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>

                    {/* CTA */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="text-center mt-16"
                    >
                        <p className="text-muted-foreground mb-4">Still have questions?</p>
                        <Link
                            href="/contact"
                            className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
                        >
                            Contact our team
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </motion.div>
                </div>
            </div>
            <Footer />
        </div >
    );
}
