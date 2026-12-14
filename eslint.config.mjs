import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescriptConfig from "eslint-config-next/typescript";

const config = [
  // Generated build output, not source: the storybook static build.
  { ignores: ["storybook-static/**"] },
  ...coreWebVitals,
  ...typescriptConfig,
];

export default config;
