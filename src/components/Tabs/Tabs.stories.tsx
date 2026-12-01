import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tabs } from './Tabs';

const meta = {
  title: 'Components/Tabs',
  component: Tabs.Root,
  parameters: {
    docs: {
      description: {
        component:
          'Switch between related views of the same object. Built on Radix Tabs: arrow keys move between tabs, Home/End jump to the ends, and panels are linked to their tabs. Always give `Tabs.List` an `aria-label`. Use a badge for counts, with `badgeLabel` so screen readers hear what the number means.',
      },
    },
  },
} satisfies Meta<typeof Tabs.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const Panels = () => (
  <>
    <Tabs.Content value="matters">Open matters for this client.</Tabs.Content>
    <Tabs.Content value="billing">Billing history and invoices.</Tabs.Content>
    <Tabs.Content value="contacts">People at the client.</Tabs.Content>
    <Tabs.Content value="archive">Archived matters.</Tabs.Content>
  </>
);

export const Default: Story = {
  render: () => (
    <Tabs.Root defaultValue="matters">
      <Tabs.List aria-label="Client profile">
        <Tabs.Trigger value="matters">Matters</Tabs.Trigger>
        <Tabs.Trigger value="billing">Billing</Tabs.Trigger>
        <Tabs.Trigger value="contacts">Contacts</Tabs.Trigger>
        <Tabs.Trigger value="archive" disabled>Archive</Tabs.Trigger>
      </Tabs.List>
      <Panels />
    </Tabs.Root>
  ),
};

export const WithBadges: Story = {
  render: () => (
    <Tabs.Root defaultValue="matters">
      <Tabs.List aria-label="Client profile">
        <Tabs.Trigger value="matters" badge={12} badgeLabel="12 open matters">Matters</Tabs.Trigger>
        <Tabs.Trigger value="billing" badge={2} badgeStatus="error" badgeLabel="2 overdue invoices">Billing</Tabs.Trigger>
        <Tabs.Trigger value="contacts">Contacts</Tabs.Trigger>
        <Tabs.Trigger value="archive">Archive</Tabs.Trigger>
      </Tabs.List>
      <Panels />
    </Tabs.Root>
  ),
};

export const Vertical: Story = {
  render: () => (
    <Tabs.Root defaultValue="matters" orientation="vertical">
      <Tabs.List aria-label="Client profile">
        <Tabs.Trigger value="matters">Matters</Tabs.Trigger>
        <Tabs.Trigger value="billing">Billing</Tabs.Trigger>
        <Tabs.Trigger value="contacts">Contacts</Tabs.Trigger>
        <Tabs.Trigger value="archive">Archive</Tabs.Trigger>
      </Tabs.List>
      <Panels />
    </Tabs.Root>
  ),
};
