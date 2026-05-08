/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Brand terracotta palette (matches original CSS vars)
        tc:    { DEFAULT: '#b5451b', light: '#fdf1ec', border: '#f3cfc4', 2: '#c94e20', 3: '#d4582a' },
        sand:  { DEFAULT: '#fdf8f3', 2: '#f7f0e8', 3: '#efe6da' },
        stone: { DEFAULT: '#1c1917', 2: '#292524', 3: '#44403c' },
        warm:  { DEFAULT: '#78716c', 2: '#a8a29e', 3: '#d6d3d1' },
        border:{ DEFAULT: '#e8e0d8', 2: '#d6cec5' },
      },
      fontFamily: {
        serif: ['"DM Serif Display"', 'Georgia', 'serif'],
        sans:  ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        xs: '0 1px 3px rgba(28,25,23,0.06)',
        sm: '0 2px 8px rgba(28,25,23,0.08),0 1px 3px rgba(28,25,23,0.05)',
        md: '0 6px 20px rgba(28,25,23,0.1),0 2px 8px rgba(28,25,23,0.06)',
        lg: '0 16px 48px rgba(28,25,23,0.13),0 6px 16px rgba(28,25,23,0.07)',
      },
      borderRadius: {
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
      },
      animation: {
        'pulse-dot': 'pulse 2s infinite',
        'fade-in': 'fadeIn 0.28s ease forwards',
        'slide-up': 'slideUp 0.28s ease forwards',
      },
      keyframes: {
        fadeIn:  { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}
