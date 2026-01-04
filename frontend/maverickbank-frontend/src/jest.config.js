export default {
  transform: {
    "^.+\\.[t|j]sx?$": "babel-jest"
  },
  transformIgnorePatterns: [
    "node_modules/(?!axios)"
  ],
  setupFilesAfterEnv: ["<rootDir>/src/setupTests.js"]
};
