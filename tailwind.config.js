/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        lab: {
          bg: 'var(--lab-bg)',
          surface: 'var(--lab-surface)',
          panel: 'var(--lab-panel)',
          border: 'var(--lab-border)',
          text: 'var(--lab-text)',
          muted: 'var(--lab-muted)',
          cyan: '#1474e0',
          amber: '#fac602',
          emerald: '#53ce17',
          rose: '#dc2626',
        },
        // Primary Bright Game Blue (#1474E0)
        cyan: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#60a5fa',
          400: '#2589ff',
          500: '#1474e0',
          600: '#1062c4',
          700: '#0d4d9b',
          800: '#1e3a8a',
          900: '#172554',
          950: '#0f172a',
        },
        // Bright Sunburst Gold (#FAC602)
        amber: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#fac602',
          500: '#eab308',
          600: '#ca8a04',
          700: '#a16207',
          800: '#854d0e',
          900: '#422006',
          950: '#281303',
        },
        // Bright Arcade Green (#53CE17)
        emerald: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#62df24',
          500: '#53ce17',
          600: '#3ea80d',
          700: '#2f8209',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
