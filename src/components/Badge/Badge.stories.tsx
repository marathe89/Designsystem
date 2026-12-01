import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from './Badge';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  args: { children: 'Active', status: 'success' },
  argTypes: { status: { control: 'inline-radio', options: ['default', 'info', 'success', 'warning', 'error'] } },
  parameters: {
    docs: {
      description: {
        component:
          'Short status or count. The text must carry the meaning on its own; colour only reinforces it. For a bare count, pass `srLabel` (e.g. "3 open items"). Known issue: the `warning` badge fails AA contrast (2.04:1) in the legacy palette; see docs/audit-report.md.',
      },
    },
  },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Statuses: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--ds-space-s2)' }}>
      <Badge status="default">Draft</Badge>
      <Badge status="info">In review</Badge>
      <Badge status="success">Active</Badge>
      <Badge status="warning">Pending</Badge>
      <Badge status="error">Overdue</Badge>
    </div>
  ),
  parameters: { a11y: { test: 'todo' } },
};
