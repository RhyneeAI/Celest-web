import type { Config } from 'tailwindcss';

// The values are in `assets/css/main.css`.
const themed = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
  content: [
    './app/**/*.{vue,js,ts,jsx,tsx}',
    './pages/**/*.{vue,js,ts,jsx,tsx}',
    './layouts/**/*.{vue,js,ts,jsx,tsx}',
    './components/**/*.{vue,js,ts,jsx,tsx}',
    './plugins/**/*.{js,ts}',
    './nuxt.config.{js,ts}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        brand: ['var(--font-brand)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font)', 'ui-sans-serif', 'sans-serif'], // figures are not set in a typewriter font
      },
      borderRadius: {
        md: 'var(--r-md)',
        lg: 'var(--r-lg)',
        xl: 'var(--r-xl)',
        '2xl': 'var(--r-xl)',
        '3xl': 'var(--r-xl)',
      },
      boxShadow: {
        sm: 'none', DEFAULT: 'none', md: 'none', lg: 'none', xl: 'none', '2xl': 'none', inner: 'none',
      },
      colors: {
        line: themed('line'),
        bg: themed('bg'),
        text: themed('text'),
        card: themed('card'),
        'card-alt': themed('card-alt'),
        violet: themed('violet'),
        lav: themed('lav'),
        badge: themed('badge'),
        dim: themed('dim'),
        muted: themed('muted'),
        neutral: themed('neutral'),
        accent: themed('accent'),
        gold: '#ffd98a',

        pst: '#03a8e6',
        prs: '#acff82',
        ftr: '#f768dd',
        byd: '#e14763',
        etr: '#8975a8',
        ins: '#7474dc',
        // The game's own colours for these are too dark for text here, so these are lighter takes on them.
        drm: '#b0a6ff',
        stl: '#e0a03c',
        glx: '#b070ff',

        ok: '#acff82',
        warn: '#ffd76a',
        bad: '#f768dd',
      },
    },
  },
  plugins: [],
} satisfies Config;
