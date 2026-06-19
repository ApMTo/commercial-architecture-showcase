import type { Config } from 'jest';

const config: Config = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '..',
  testRegex: '.*\\.spec\\.ts$',
  testPathIgnorePatterns: ['\\.integration\\.spec\\.ts$'],
  transform: { '^.+\\.(t|j)s$': 'ts-jest' },
  collectCoverageFrom: [
    'auth/**/*.ts',
    'organizations/**/*.ts',
    'datasets/**/*.ts',
    'common/**/*.ts',
    '!**/*.module.ts',
  ],
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@auth/(.*)$': '<rootDir>/auth/$1',
    '^@organizations/(.*)$': '<rootDir>/organizations/$1',
    '^@datasets/(.*)$': '<rootDir>/datasets/$1',
    '^@cache/(.*)$': '<rootDir>/cache/$1',
    '^@jobs/(.*)$': '<rootDir>/jobs/$1',
    '^@database/(.*)$': '<rootDir>/database/$1',
    '^@common/(.*)$': '<rootDir>/common/$1',
  },
};

export default config;
