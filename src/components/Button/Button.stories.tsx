import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Save matter', variant: 'primary', appearance: 'contained' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger', 'info', 'positive'] },
    appearance: { control: 'inline-radio', options: ['contained', 'outlined', 'text'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Use one `contained` button per view for the main action; `outlined` for secondary actions; `text` for low-emphasis actions in dense areas. Use `danger` only for destructive actions, with a confirmation step. Do not use colour alone to signal meaning: the label must say what happens.',
      },
    },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--ds-space-s4)' }}>
      {(['contained', 'outlined', 'text'] as const).map((appearance) => (
        <div key={appearance} style={{ display: 'flex', gap: 'var(--ds-space-s3)', flexWrap: 'wrap' }}>
          {(['primary', 'secondary', 'danger', 'info', 'positive'] as const).map((variant) => (
            <Button key={variant} variant={variant} appearance={appearance}>
              {variant}
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };
