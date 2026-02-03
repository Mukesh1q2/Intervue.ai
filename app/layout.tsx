import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.v2.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Intervue AI - FAANG-Grade Interview Preparation',
  description: 'AI-powered interview preparation platform with voice-first interaction, Gemini-powered interviews, and real-time feedback. Practice for FAANG-level technical interviews.',
  keywords: ['interview', 'AI', 'technical interview', 'FAANG', 'Gemini', 'voice interview', 'job preparation'],
  authors: [{ name: 'Intervue AI' }],
  openGraph: {
    title: 'Intervue AI - FAANG-Grade Interview Preparation',
    description: 'AI-powered interview preparation with voice-first interaction and real-time feedback.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Intervue AI - FAANG-Grade Interview Preparation',
    description: 'AI-powered interview preparation with voice-first interaction and real-time feedback.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import AuthProvider from '@/components/providers/AuthProvider';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased bg-background text-foreground transition-colors duration-300`}
      >
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            {/* Background gradient mesh */}
            <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
              <div className="absolute inset-0 bg-background transition-colors duration-300" />
              <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-50 dark:opacity-100" />
              <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-ai/10 rounded-full blur-3xl opacity-50 dark:opacity-100" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-ai-accent/5 rounded-full blur-3xl opacity-30 dark:opacity-100" />
            </div>

            {/* Main content */}
            <main className="min-h-screen relative">
              {children}
            </main>
            <Toaster />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
