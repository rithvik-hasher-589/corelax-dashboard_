// module.exports = {
//   preset: 'ts-jest',
//   testEnvironment: 'jsdom',
//   moduleNameMapper: {
//     '^@/(.*)$': '<rootDir>/src/$1'
//   },
//   transform: {
//     '^.+\\.(ts|tsx)$': 'ts-jest'
//   },
//   testMatch: ['**/__tests__/**/*.test.(ts|tsx)'],
// }

// jest.config.cjs
// Note: avoid requiring `ts-jest/utils` directly to stay compatible across ts-jest versions.
// If you need to map tsconfig `paths`, use `pathsToModuleNameMapper` from `ts-jest` and ensure the
// installed ts-jest version exposes it. For this repo we have an explicit moduleNameMapper below.
const { compilerOptions } = require('./tsconfig.json')

module.exports = {
  // Use ts-jest preset for TypeScript + JSX
  preset: 'ts-jest',
  testEnvironment: 'jsdom',

  // Where to find tests
  testMatch: ['**/__tests__/**/*.(spec|test).?(c)ts?(x)'],

  // Allow these extensions to be resolved
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],

  // Transform TypeScript/TSX using ts-jest
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
  },

  // Add any node_modules to transform if they ship ESM
  // e.g. transformIgnorePatterns: ['/node_modules/(?!(module-to-transform)/)']
  transformIgnorePatterns: ['/node_modules/(?!(some-esm-module)/)'],

  // Map path aliases from tsconfig (optional) — useful for `@/...` imports
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|gif|svg)$': '<rootDir>/__mocks__/fileMock.js',
    // if you're using paths in tsconfig, uncomment next line and install ts-jest >= 27
    // ...pathsToModuleNameMapper(compilerOptions.paths || {}, { prefix: '<rootDir>/' }),
  },

  // Setup testing-library matchers, mock globals, etc.
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],

  // Optional: verbose results
  // verbose: true,
}
