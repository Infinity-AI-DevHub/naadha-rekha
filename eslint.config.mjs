import tseslint from 'typescript-eslint';

export default [
  { ignores: ['**/.next/**', '**/dist/**', '**/next-env.d.ts'] },
  ...tseslint.configs.recommended.map((config) => ({
    ...config,
    files: ['apps/**/*.ts', 'apps/**/*.tsx'],
  })),
  {
    files: ['apps/api/src/**/*.ts'],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          property: '$queryRawUnsafe',
          message: 'Use parameterized Prisma queries or tagged SQL.',
        },
        {
          property: '$executeRawUnsafe',
          message: 'Use parameterized Prisma queries or tagged SQL.',
        },
      ],
    },
  },
];
