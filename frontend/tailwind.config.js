export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        page: 'var(--bg-page)',
        card: 'var(--bg-card)',
        surface: 'var(--bg-surface)',
        hover: 'var(--bg-hover)',
        'input-bg': 'var(--bg-input)',
        't-primary': 'var(--text-primary)',
        't-secondary': 'var(--text-secondary)',
        't-muted': 'var(--text-muted)',
        't-on-accent': 'var(--text-on-accent)',
        'b-default': 'var(--border-default)',
        'b-light': 'var(--border-light)',
      },
      boxShadow: {
        card: 'var(--card-shadow)',
      },
      keyframes: {
        scaleIn: {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        scaleIn: 'scaleIn 0.2s ease-out',
        slideUp: 'slideUp 0.3s ease-out',
      },
    },
  },
  plugins: [],
}