import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        hex: {
          offset: '#607D8B',
          byte: '#C62828',
          ascii: '#2E7D32',
          highlight: '#FFD700',
          selection: '#42A5F5',
          region: {
            header: '#7B1FA2',
            data: '#1565C0',
            directory: '#00838F',
            metadata: '#558B2F',
            footer: '#E65100',
            code: '#AD1457',
            unknown: '#757575',
          },
        },
      },
      fontFamily: {
        mono: ['Consolas', 'Monaco', 'Courier New', 'monospace'],
      },
      spacing: {
        'hex-cell': '2rem',
      },
    },
  },
  plugins: [],
} satisfies Config;
