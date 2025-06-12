module.exports = {
  root: true,
  extends: [
    'eslint:recommended',
    'expo'
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true
    }
  },
  rules: {
    'react/prop-types': 'off',
    'react/react-in-jsx-scope': 'off',
    'no-unused-vars': 'off'
  },
  env: {
    'react-native/react-native': true,
    es2021: true
  }
}; 