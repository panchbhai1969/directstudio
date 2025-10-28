import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({
  baseDirectory: __dirname,
})

export default [
  // Convert older-style ESLint configs into the new flat config format:
  ...compat.extends(
    // Next.js recommended rules + core web vitals:
    'next/core-web-vitals',
    // Next.js + TypeScript recommended rules:
    'next/typescript',
    // Turborepo / Turbopack:
    'turbo',
    // Prettier for code formatting consistency:
    'prettier'
  ),
  {
    // Here you can set additional overrides, plugins, or rules:
    rules: {
      // example: turn off the no-console rule
      // 'no-console': 'off',

      // example: enforce consistent return
      // 'consistent-return': 'error',
    },
  },
]
