/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Base palette (using CSS variables)
        background: {
          DEFAULT: 'var(--background-primary)',
          secondary: 'var(--background-secondary)',
          tertiary: 'var(--background-tertiary)',
        },
        foreground: 'var(--text-primary)',
        muted: {
          DEFAULT: 'var(--background-secondary)',
          foreground: 'var(--text-muted)',
        },
        // Glass surface colors
        glass: {
          light: 'var(--glass-light)',
          DEFAULT: 'var(--glass-default)',
          heavy: 'var(--glass-heavy)',
          border: 'var(--glass-border)',
        },
        // Primary accent
        primary: {
          DEFAULT: 'var(--primary-default)',
          glow: 'var(--primary-glow)',
          hover: 'var(--primary-hover)',
          foreground: '#ffffff',
        },
        // AI/Voice gradients
        ai: {
          DEFAULT: 'var(--ai-default)',
          glow: 'var(--ai-glow)',
          accent: 'var(--ai-accent)',
        },
        // Semantic colors
        success: 'var(--success)',
        warning: 'var(--warning)',
        error: 'var(--error)',
        info: 'var(--info)',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
        // Professional Resume Fonts
        calibri: ['Calibri', 'Candara', 'Segoe UI', 'sans-serif'],
        arial: ['Arial', 'Helvetica Neue', 'Helvetica', 'sans-serif'],
        lato: ['var(--font-lato)', 'Lato', 'sans-serif'],
        roboto: ['var(--font-roboto)', 'Roboto', 'sans-serif'],
        garamond: ['var(--font-garamond)', 'EB Garamond', 'Garamond', 'Georgia', 'serif'],
        georgia: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        montserrat: ['var(--font-montserrat)', 'Montserrat', 'sans-serif'],

        // Corporate Fonts
        merriweather: ['var(--font-merriweather)', 'serif'],
        playfair: ['var(--font-playfair)', 'serif'],
        source: ['var(--font-source-sans)', 'sans-serif'],
        ibm: ['var(--font-ibm-plex)', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'waveform': 'waveform 1s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        waveform: {
          '0%, 100%': { transform: 'scaleY(1)' },
          '50%': { transform: 'scaleY(0.5)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)' },
          '100%': { boxShadow: '0 0 40px rgba(139, 92, 246, 0.6)' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'mesh-gradient': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      },
    },
  },
  plugins: [],
}
