import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: [
    '@storybook/addon-docs',
    '@storybook/addon-a11y',
    // Serves an MCP endpoint at http://localhost:6006/mcp so coding agents can read
    // component docs and stories instead of guessing props. See CLAUDE.md.
    '@storybook/addon-mcp',
  ],
};
export default config;
