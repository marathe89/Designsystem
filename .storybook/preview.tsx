import type { Preview } from '@storybook/react-vite';
import '../build/css/tokens.css';
import '../src/styles/base.css';

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Theme mode (Aderant Base / Dark)',
      toolbar: { title: 'Theme', icon: 'mirror', items: ['light', 'dark'], dynamicTitle: true },
    },
    density: {
      description: 'Density mode',
      toolbar: { title: 'Density', icon: 'component', items: ['comfortable', 'compact'], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: 'light', density: 'comfortable' },
  decorators: [
    (Story, context) => {
      const { theme, density } = context.globals;
      document.documentElement.dataset.theme = theme;
      document.documentElement.dataset.density = density;
      return (
        <div style={{ background: 'var(--ds-color-layer-default)', color: 'var(--ds-color-text-primary)', padding: 'var(--ds-space-s5)' }}>
          <Story />
        </div>
      );
    },
  ],
  parameters: {
    a11y: { test: 'error' },
    controls: { expanded: true },
  },
};
export default preview;
