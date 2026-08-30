/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FBFBF9',
        ink: '#1E1B16',
        rule: '#E4E2DA',
        muted: '#6B675E',
        status: {
          want: '#5B6B7C',
          reading: '#A8641C',
          done: '#4F6B4A',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      maxWidth: {
        column: '40rem',
      },
      letterSpacing: {
        micro: '0.12em',
      },
    },
  },
  plugins: [],
};
