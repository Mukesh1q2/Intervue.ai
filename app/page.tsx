import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { AISpark } from '@/components/ui/ai-spark';
import { AgentsSection } from '@/components/home/AgentsSection';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Header />

      {/* Hero Section */}
      <section className="pt-32 pb-24 px-6 relative">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <AISpark className="top-1/4 left-1/4 bg-primary/30 w-96 h-96 blur-[120px]" delay={0} />
          <AISpark className="bottom-1/3 right-1/4 bg-purple-500/20 w-80 h-80 blur-[100px]" delay={1} />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 text-center animate-in fade-in slide-in-from-bottom-4 duration-1000 fill-mode-backwards">
          <div>
            <div className="inline-block mb-6 px-4 py-1.5 rounded-full border border-border/50 bg-secondary/50 backdrop-blur-sm">
              <span className="text-sm font-medium text-muted-foreground">ONE PLATFORM. FOUR SPECIALISTS.</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8">
              <span className="text-foreground">Prepare Smarter.</span>
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400">
                Apply Confidently.
              </span>
            </h1>

            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed">
              Intervue AI is an AI-powered career platform that helps you discover opportunities,
              prepare with intent, and execute with confidence. No hacks. Just clarity.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/jobs">
                <button className="px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2">
                  Explore Jobs with Scout
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="/resume">
                <button className="px-8 py-4 bg-secondary border border-border/50 text-foreground font-medium rounded-lg hover:bg-secondary/80 transition-colors">
                  Build Resume
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Agents Section (Client Component) */}
      <AgentsSection />

      {/* Flow Section */}
      <section className="py-24 px-6 border-y border-border/50">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-16">
            How It All Comes Together
          </h2>

          <div className="relative">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-[2.25rem] left-0 w-full h-0.5 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-orange-500/20" />

            <div className="grid md:grid-cols-4 gap-12">
              {[
                { step: '01', title: 'Discover', agent: 'Scout' },
                { step: '02', title: 'Align', agent: 'Architect' },
                { step: '03', title: 'Create', agent: 'Composer' },
                { step: '04', title: 'Connect', agent: 'Connector' },
              ].map((item, i) => (
                <div key={i} className="relative z-10 flex flex-col items-center">
                  <div className="w-20 h-20 rounded-full bg-card border-4 border-muted flex items-center justify-center text-xl font-bold text-muted-foreground mb-6 shadow-xl">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">via {item.agent}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust & CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-foreground mb-8">Trust By Design</h2>
          <div className="grid md:grid-cols-2 gap-8 mb-16 text-left">
            <div className="bg-card p-6 rounded-xl border border-border/50">
              <h4 className="font-semibold text-foreground mb-2">No Dark Patterns</h4>
              <p className="text-muted-foreground text-sm">We don't use fear of missing out or fake urgency. You move at your own pace.</p>
            </div>
            <div className="bg-card p-6 rounded-xl border border-border/50">
              <h4 className="font-semibold text-foreground mb-2">No Hidden Automation</h4>
              <p className="text-muted-foreground text-sm">You verify every message and resume before it's sent. You are always in control.</p>
            </div>
          </div>

          <div className="mt-16 pt-16 border-t border-border/50">
            <h2 className="text-4xl font-bold text-foreground mb-6">Start With Clarity.</h2>
            <p className="text-xl text-muted-foreground mb-10">
              Build your resume. Discover relevant jobs. Prepare with intent.
            </p>
            <Link href="/jobs">
              <button className="px-10 py-5 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-blue-500/20 transition-all transform hover:-translate-y-1">
                Get Started with Intervue AI
              </button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
