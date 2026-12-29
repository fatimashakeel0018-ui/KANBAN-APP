/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#F8F6FF',
          100: '#F1ECFF',
          200: '#E4D9FF',
          300: '#CFC0FF',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#4C1D95',
          950: '#2E1065',
        },
        canvas: '#F8F6FF',
        surface: '#FFFFFF',
        ink: '#1E1B2E',
        muted: '#6B6480',
        line: '#E6E1F5',
        success: '#059669',
        'success-soft': '#ECFDF5',
        danger: '#E11D48',
        'danger-soft': '#FFF1F2',
      },
      boxShadow: {
        soft: '0 4px 20px -4px rgba(109, 40, 217, 0.08), 0 2px 6px -2px rgba(30, 27, 46, 0.04)',
        card: '0 24px 64px -16px rgba(91, 33, 182, 0.16), 0 8px 24px -8px rgba(30, 27, 46, 0.06)',
        task: '0 2px 10px -2px rgba(109, 40, 217, 0.07), 0 1px 3px rgba(30, 27, 46, 0.04)',
        'task-hover': '0 14px 28px -10px rgba(109, 40, 217, 0.18), 0 4px 10px -4px rgba(30, 27, 46, 0.06)',
        glow: '0 10px 28px -6px rgba(124, 58, 237, 0.42)',
        'glow-sm': '0 6px 16px -4px rgba(124, 58, 237, 0.35)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96) translateY(6px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'float-slower': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(7px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in': 'fade-in 0.25s ease-out both',
        'scale-in': 'scale-in 0.25s cubic-bezier(0.16, 1, 0.3, 1) both',
        'float-slow': 'float-slow 6s ease-in-out infinite',
        'float-slower': 'float-slower 7.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
