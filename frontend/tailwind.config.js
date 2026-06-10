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
    },
  },
  plugins: [],
}