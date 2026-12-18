import type { StorybookConfig } from "@storybook/nextjs-vite";

export default {
  stories: ["../tests/browser/stories/*.stories.tsx"],
  framework: "@storybook/nextjs-vite",
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
  ],
} satisfies StorybookConfig;
