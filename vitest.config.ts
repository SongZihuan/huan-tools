import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const rootDir = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  test: {
    environment: 'node',
    projects: [
      {
        test: {
          name: 'web:app',
          root: rootDir('./web'),
          include: ['app/**/*.test.ts', 'vite.config.test.ts'],
          environment: 'node',
        },
      },
      {
        test: {
          name: 'web:scripts',
          root: rootDir('./web'),
          include: ['scripts/**/*.test.ts'],
          environment: 'node',
        },
      },
      {
        test: {
          name: 'api',
          root: rootDir('./api'),
          include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
          environment: 'node',
        },
      },
      {
        test: {
          name: 'tests',
          root: rootDir('.'),
          include: ['tests/**/*.test.ts'],
          environment: 'node',
        },
      },
    ],
  },
});
