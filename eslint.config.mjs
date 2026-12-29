import tseslint from 'typescript-eslint';

export default [
  { ignores: ['**/.next/**', '**/dist/**', '**/next-env.d.ts'] },
  ...tseslint.configs.recommended.map((config) => ({
    ...config,
    files: ['apps/**/*.ts', 'apps/**/*.tsx'],
  })),
];
