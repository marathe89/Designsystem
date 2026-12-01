import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';
import { axeViolations } from '../../test-utils';

describe('Button', () => {
  it('renders a native button with type="button" by default', () => {
    render(<Button>Save</Button>);
    const btn = screen.getByRole('button', { name: 'Save' });
    expect(btn).toHaveAttribute('type', 'button');
    expect(btn).toHaveAttribute('data-variant', 'primary');
    expect(btn).toHaveAttribute('data-appearance', 'contained');
  });

  it('maps variant and appearance to data attributes the CSS keys off', () => {
    render(<Button variant="danger" appearance="outlined">Delete</Button>);
    const btn = screen.getByRole('button', { name: 'Delete' });
    expect(btn).toHaveAttribute('data-variant', 'danger');
    expect(btn).toHaveAttribute('data-appearance', 'outlined');
  });

  it('does not fire onClick when disabled', () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Save</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('hides a decorative start icon from assistive tech', () => {
    render(<Button startIcon={<svg data-testid="icon" />}>Add</Button>);
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(<><Button>Save</Button><Button variant="secondary" appearance="text">Cancel</Button></>);
    expect(await axeViolations(container)).toEqual([]);
  });
});
