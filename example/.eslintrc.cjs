module.exports = {
  extends: [require.resolve('@our-team/frontend-collab-kit/configs/eslint.js')],
  parserOptions: {
    project: ['./tsconfig.app.json', './tsconfig.node.json'],
    tsconfigRootDir: __dirname,
  },
};
