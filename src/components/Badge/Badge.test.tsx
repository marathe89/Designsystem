import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';
import { axeViolations } from '../../test-utils';

describe('Badge', () => {
  it('shows its text and status', () => {
    render(<Badge status="warning">Pending</Badge>);
    expect(screen.getByText('Pending').parentElement).toHaveAttribute('data-status', 'warning');
  });

  it('replaces a bare count with screen-reader wording when srLabel is given', () => {
    const { container } = render(<Badge srLabel="3 open items">3</Badge>);
    expect(screen.getByText('3')).toHaveAttribute('aria-hidden', 'true');
    expect(container).toHaveTextContent('3 open items');
  });

  it('has no axe violations', async () => {
    const { container } = render(<Badge status="success">Active</Badge>);
    expect(await axeViolations(container)).toEqual([]);
  });
});
