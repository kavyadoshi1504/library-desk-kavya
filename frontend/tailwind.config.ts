import type { Config } from 'tailwindcss';
const token = (name: string) => `var(--${name})`;
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: token('background'),
        surface: token('surface'),
        foreground: token('foreground'),
        muted: token('muted'),
        border: token('border'),
        input: token('input'),
        primary: token('primary'),
        'primary-foreground': token('primary-foreground'),
        danger: token('danger'),
        success: token('success'),
        warning: token('warning'),
      },
    },
  },
  plugins: [],
};
export default config;
