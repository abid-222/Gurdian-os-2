/* OWNER: Abir (2nd Lead - Frontend / UI / 3D)
   PURPOSE: Lint rules
   VIVA: be ready to explain the input, the processing and the output of this file. */
import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import hooks from 'eslint-plugin-react-hooks'
export default [
  { ignores: ['dist'] }, js.configs.recommended,
  { files: ['**/*.{js,jsx}'], languageOptions: { globals: { ...globals.browser, ...globals.node }, parserOptions: { ecmaFeatures: { jsx: true } }, sourceType: 'module' },
    plugins: { react, 'react-hooks': hooks }, settings: { react: { version: '18' } },
    rules: { ...react.configs.recommended.rules, ...hooks.configs.recommended.rules, 'react/prop-types': 'off', 'react/react-in-jsx-scope': 'off', 'react/no-unescaped-entities': 'off' } },
]
