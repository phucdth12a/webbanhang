import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    container: { center: true, padding: '1rem', screens: { '2xl': '1200px' } },
    extend: {
      colors: {
        primary: { DEFAULT: '#E8742A', dark: '#B4571B', mid: '#C9631F', deep: '#A84E15' },
        accent: { DEFAULT: '#C95F1B', light: '#F5A66D' },
        dark: '#262626',
        border: '#DDD6CF',
        soft: '#F4F1EE',
      },
      fontFamily: {
        sans: ['var(--font-be-vietnam)', 'Roboto', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [typography],
};
export default config;
