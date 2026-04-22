module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.spec.ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/migrations/**',
    '!src/seeders/**',
  ],
  coverageThreshold: {
    global: { lines: 80 },
  },
};
