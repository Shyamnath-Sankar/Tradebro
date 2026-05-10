/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        background: 'var(--color-bg)',
        surface: 'var(--color-surface)',
        elevated: 'var(--color-elevated)',
        primary: 'var(--color-primary)',
        main: 'var(--color-main)',
        muted: 'var(--color-muted)',
        dim: 'var(--color-dim)',
        border: 'var(--color-border)',
        bullish: '#06d6a0',
        bearish: '#ef233c',
        neutral: '#f4a261',
      },
      boxShadow: {
        glow: '0 14px 34px rgba(22, 119, 255, 0.28)',
        card: '0 8px 30px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [],
}
