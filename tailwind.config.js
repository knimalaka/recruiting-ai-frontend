export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        rm: {
          black:    '#000000',
          purple:   '#9999FF',
          teal:     '#43EFCE',
          pink:     '#FF8383',
          white:    '#FFFFFF',
          bg:       '#FFFFFF',
          surface:  '#F7F7F7',
          surface2: '#EFEFEF',
          border:   '#E0E0E0',
          borderMd: '#C8C8C8',
          text:     '#000000',
          muted:    '#666666',
          hint:     '#999999',
          purpleLt: '#E8E8FF',
          tealLt:   '#E0FAF5',
          pinkLt:   '#FFE8E8',
        },
      },
      fontFamily: {
        heading: ['Franie', 'Futura', 'Inter', 'system-ui', 'sans-serif'],
        sans:    ['Inter', 'Calibri', 'system-ui', 'sans-serif'],
        mono:    ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      borderRadius: {
        rm:      '6px',
        'rm-lg': '12px',
        'rm-xl': '20px',
      },
      boxShadow: {
        rm:      '0 1px 4px rgba(0,0,0,0.08), 0 2px 12px rgba(0,0,0,0.05)',
        teal:    '0 0 20px rgba(67,239,206,0.25)',
        purple:  '0 0 20px rgba(153,153,255,0.30)',
      },
    },
  },
  plugins: [],
};
