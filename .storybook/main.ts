import type { StorybookConfig } from '@storybook/react-vite';
import remarkGfm from 'remark-gfm';

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: [
    {
      // GitHub-flavoured markdown so MDX docs can use tables.
      name: '@storybook/addon-docs',
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    '@storybook/addon-a11y',
    // Serves an MCP endpoint at http://localhost:6006/mcp so coding agents can read
    // component docs and stories instead of guessing props. See CLAUDE.md.
    '@storybook/addon-mcp',
  ],
};
export default config;
