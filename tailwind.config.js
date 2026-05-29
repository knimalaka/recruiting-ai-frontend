export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        rm: {
          black:    '#1A1714',
          purple:   '#8B8BFF',
          teal:     '#43EFCE',
          tealDk:   '#2ABFA0',
          pink:     '#FF6B7A',
          white:    '#FFFFFF',
          bg:       '#F4F4F1',
          surface:  '#FFFFFF',
          surface2: '#EEEEED',
          border:   '#E2E2DE',
          borderMd: '#C4C4C0',
          text:     '#1A1714',
          muted:    '#5C5C58',
          hint:     '#9A9A96',
          purpleLt: '#EEEEFF',
          tealLt:   '#DCF9F2',
          pinkLt:   '#FFE8EC',
        },
      },
      fontFamily: {
        heading:   ['Franie', '"Plus Jakarta Sans"', 'Futura', 'Inter', 'system-ui', 'sans-serif'],
        sans:      ['Inter', 'Calibri', 'system-ui', 'sans-serif'],
        mono:      ['JetBrains Mono', 'Fira Code', 'monospace'],
        condensed: ['"Barlow Condensed"', '"Bebas Neue"', 'Impact', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        rm:      '8px',
        'rm-lg': '14px',
        'rm-xl': '24px',
      },
      boxShadow: {
        rm:      '0 1px 3px rgba(0,0,0,0.05), 0 4px 20px rgba(0,0,0,0.08)',
        'rm-lg': '0 4px 8px rgba(0,0,0,0.06), 0 16px 48px rgba(0,0,0,0.12)',
        teal:    '0 0 28px rgba(67,239,206,0.35)',
        purple:  '0 0 28px rgba(139,139,255,0.35)',
        pink:    '0 0 24px rgba(255,107,122,0.30)',
      },
    },
  },
  plugins: [],
};
