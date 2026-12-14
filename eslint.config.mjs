import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'worker/**/*', 'scripts/**/*']
  },
  firebaseRulesPlugin.configs['flat/recommended']
];
