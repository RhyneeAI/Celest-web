import type { Config } from 'tailwindcss';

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
        sans: ['"Exo 2"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        brand: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        xl: '0.5rem',
        '2xl': '0.5rem',
        '3xl': '0.625rem',
      },
      boxShadow: {
        sm: 'none', DEFAULT: 'none', md: 'none', lg: 'none', xl: 'none', '2xl': 'none', inner: 'none',
      },
      colors: {
        line: '#262a45',
        bg: '#0c0c22',
        text: '#fffafa',
        card: '#1a1d32',
        'card-alt': '#1e203a',
        violet: '#16133e',
        lav: '#3f3c68',
        badge: '#7b5d85',
        dim: '#6f6e80',
        muted: '#9a99a8',
        neutral: '#8886a0',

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
