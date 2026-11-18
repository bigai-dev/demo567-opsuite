import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

export default [
  { ignores: ['dist', 'node_modules', '.next', 'out'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^[A-Z_]' }],
      // Next.js page/layout exports (metadata, etc.) are allowed next to components
      'react-refresh/only-export-components': ['warn', {
        allowConstantExport: true,
        allowExportNames: reactRefresh.configs.next.rules['react-refresh/only-export-components'][1].allowExportNames,
      }],
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
  {
    files: ['next.config.mjs', 'postcss.config.mjs', 'eslint.config.js', 'tests/**/*.js'],
    languageOptions: { globals: { ...globals.node } },
  },
]
