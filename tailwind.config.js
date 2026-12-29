export default {
  content: ['./src/**/*.{ts,tsx}'],
  corePlugins: ['preflight', 'backgroundColor', 'textColor', 'fontFamily', 'fontSmoothing'],
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--paper))',
        ink: 'rgb(var(--ink))',
      },
      fontFamily: {
        hand: ['"Gloria Hallelujah"', 'cursive'],
      },
    },
  },
};
