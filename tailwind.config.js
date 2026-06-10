export default {
  content: [
    "./frontend/index.html",
    "./frontend/src/**/*.{js,ts,jsx,tsx}",
    "./resources/views/**/*.php",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'page': 'var(--bg-page)',
        'card': 'var(--bg-card)',
        'surface': 'var(--bg-surface)',
        'input': 'var(--bg-input)',
        'primary-text': 'var(--text-primary)',
        'secondary-text': 'var(--text-secondary)',
        'muted-text': 'var(--text-muted)',
        'border-default': 'var(--border-default)',
        'header-bg': 'var(--header-bg)',
        'sidebar-bg': 'var(--sidebar-bg)'
      }
    },
  },
  plugins: [],
}