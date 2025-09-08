/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/lambda"],
  moduleFileExtensions: ["ts", "js", "json"],
  collectCoverageFrom: ["lambda/**/*.{ts,js}"],
  coveragePathIgnorePatterns: ["/node_modules/"],
};
