import { render, screen, fireEvent } from '@testing-library/react';
import { Tabs } from './Tabs';
import { axeViolations } from '../../test-utils';

function Example() {
  return (
    <Tabs.Root defaultValue="matters">
      <Tabs.List aria-label="Client profile">
        <Tabs.Trigger value="matters" badge={3} badgeLabel="3 open matters">Matters</Tabs.Trigger>
        <Tabs.Trigger value="billing">Billing</Tabs.Trigger>
        <Tabs.Trigger value="archive" disabled>Archive</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="matters">Matters panel</Tabs.Content>
      <Tabs.Content value="billing">Billing panel</Tabs.Content>
      <Tabs.Content value="archive">Archive panel</Tabs.Content>
    </Tabs.Root>
  );
}

describe('Tabs', () => {
  it('exposes tablist, tab and tabpanel roles', () => {
    render(<Example />);
    expect(screen.getByRole('tablist', { name: 'Client profile' })).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Matters panel');
  });

  it('announces the badge with its screen-reader label', () => {
    render(<Example />);
    expect(screen.getByRole('tab', { name: /3 open matters/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('switches panels when another tab is chosen', () => {
    render(<Example />);
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Billing' }), { button: 0 });
    expect(screen.getByRole('tab', { name: 'Billing' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Billing panel');
  });

  it('keeps disabled tabs unselectable', () => {
    render(<Example />);
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Archive' }), { button: 0 });
    expect(screen.getByRole('tab', { name: 'Archive' })).toHaveAttribute('aria-selected', 'false');
  });

  it('has no axe violations', async () => {
    const { container } = render(<Example />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
