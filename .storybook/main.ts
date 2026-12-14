import type { StorybookConfig } from "@storybook/nextjs-vite";

const config: StorybookConfig = {
  // decision-1 fixes the framework; the pinned major is verified against
  // its peer range: @storybook/nextjs-vite@11.0.4 accepts next ^15 || ^16,
  // and this application pins next 16.5.1 (decision-1, amended 14 Dec 2026).
  framework: "@storybook/nextjs-vite",
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    // Turns every story into a test; wired up in vitest.config.ts.
    "@storybook/addon-vitest",
  ],
};

export default config;
