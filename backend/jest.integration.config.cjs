module.exports = {
  ...require("./jest.config.cjs"),
  testMatch: ["<rootDir>/test/**/*.integration-spec.ts"],
  setupFiles: ["<rootDir>/test/setup-env.cjs"],
};
