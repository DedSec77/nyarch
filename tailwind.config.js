/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // User palette — darkest to lightest
        term: {
          950: '#0b0b0d',
          900: '#151517',
          850: '#1b1b1d',
          800: '#212124',
          750: '#262629',
          700: '#2b2b2e',
        },
        // Cyberpunk accents (kept within a muted terminal vibe)
        neon: {
          green: '#00ff9c',
          cyan: '#22d3ee',
          magenta: '#ff2fb9',
          amber: '#ffb000',
          red: '#ff3b5c',
        },
        ink: {
          DEFAULT: '#e6e6e9',
          dim: '#9a9aa3',
          faint: '#5c5c66',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        neon: '0 0 0 1px rgba(0,255,156,0.25), 0 0 18px -4px rgba(0,255,156,0.35)',
        'neon-cyan': '0 0 0 1px rgba(34,211,238,0.25), 0 0 18px -4px rgba(34,211,238,0.35)',
        glow: '0 0 24px -6px rgba(0,255,156,0.25)',
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '92%': { opacity: '1' },
          '93%': { opacity: '0.6' },
          '94%': { opacity: '1' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'seam-shift': {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
      },
      animation: {
        blink: 'blink 1s step-end infinite',
        flicker: 'flicker 4s linear infinite',
        scan: 'scan 6s linear infinite',
        'fade-in': 'fade-in 0.2s ease-out',
        'seam-shift': 'seam-shift 6s linear infinite',
      },
    },
  },
  plugins: [],
}
