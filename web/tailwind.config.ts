import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    container: { center: true, padding: '1rem', screens: { '2xl': '1200px' } },
    extend: {
      colors: {
        primary: { DEFAULT: '#155BB8', dark: '#133960', mid: '#1e4d7e', deep: '#2b4a9c' },
        accent: { DEFAULT: '#0284c7', light: '#38bdf8' },
        dark: '#0a1c33',
        border: '#d0d9e5',
        soft: '#eef1f7',
      },
      fontFamily: {
        sans: ['var(--font-be-vietnam)', 'Roboto', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [typography],
};
export default config;
