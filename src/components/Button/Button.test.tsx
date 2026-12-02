import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';
import type { ButtonSize } from './Button';
import { axeViolations } from '../../test-utils';

const Icon = () => <svg data-testid="icon" viewBox="0 0 24 24" />;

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
    render(<Button startIcon={<Icon />}>Add</Button>);
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(<><Button>Save</Button><Button variant="secondary" appearance="text">Cancel</Button></>);
    expect(await axeViolations(container)).toEqual([]);
  });
});

// Safe-update contract: what existing callers get must not change when new props are added.
describe('Button: backward compatibility', () => {
  it('a Button with no new props renders exactly as before (no size, shape, loading or width attributes)', () => {
    render(<Button>Save</Button>);
    const btn = screen.getByRole('button', { name: 'Save' });
    for (const attr of ['data-size', 'data-shape', 'data-icon-only', 'data-full-width', 'data-loading', 'aria-busy', 'aria-disabled']) {
      expect(btn).not.toHaveAttribute(attr);
    }
    expect(btn).toHaveClass('ds-button');
  });

  it('keeps the same inner markup as 0.1.0, so existing CSS selectors still match', () => {
    render(<Button startIcon={<svg />}>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' }).innerHTML).toBe(
      '<span class="ds-button__icon" aria-hidden="true"><svg></svg></span><span class="ds-button__label">Save</span>',
    );
  });

  it('still passes through native attributes and custom class names', () => {
    render(<Button className="x" type="submit" name="save" form="f1">Save</Button>);
    const btn = screen.getByRole('button', { name: 'Save' });
    expect(btn).toHaveClass('ds-button', 'x');
    expect(btn).toHaveAttribute('type', 'submit');
    expect(btn).toHaveAttribute('name', 'save');
  });
});

describe('Button: Figma parity (spec/figma/button.json)', () => {
  it.each<ButtonSize>(['large', 'medium', 'small', 'xsmall'])('size="%s" sets data-size', (size) => {
    render(<Button size={size}>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-size', size);
  });

  it('shape="rounded" sets data-shape; rectangular is the default and adds nothing', () => {
    render(<><Button shape="rounded">Pill</Button><Button shape="rectangular">Rect</Button></>);
    expect(screen.getByRole('button', { name: 'Pill' })).toHaveAttribute('data-shape', 'rounded');
    expect(screen.getByRole('button', { name: 'Rect' })).not.toHaveAttribute('data-shape');
  });

  it('fullWidth sets data-full-width', () => {
    render(<Button fullWidth>Continue</Button>);
    expect(screen.getByRole('button', { name: 'Continue' })).toHaveAttribute('data-full-width');
  });

  it('renders an end icon, hidden from assistive tech', () => {
    render(<Button endIcon={<Icon />}>Next</Button>);
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
  });
});

describe('Button: icon only', () => {
  it('takes its accessible name from aria-label and hides the icon', () => {
    render(<Button iconOnly aria-label="Go back"><Icon /></Button>);
    const btn = screen.getByRole('button', { name: 'Go back' });
    expect(btn).toHaveAttribute('data-icon-only');
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('warns in development when aria-label is missing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    // @ts-expect-error: the type requires aria-label for iconOnly; this checks the runtime guard for JS callers.
    render(<Button iconOnly><Icon /></Button>);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'));
    warn.mockRestore();
  });
});

describe('Button: loading', () => {
  it('keeps focus, ignores clicks, and announces loading', () => {
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>Save</Button>);
    const btn = screen.getByRole('button', { name: /^Save\s*,\s*loading$/ });
    expect(btn).not.toBeDisabled(); // stays focusable so keyboard users keep their place
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(btn).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('keeps the label in the DOM so the button does not change size', () => {
    render(<Button loading>Save</Button>);
    expect(screen.getByText('Save')).toBeInTheDocument();
  });

  it('can be focused with the keyboard while loading', () => {
    render(<Button loading>Save</Button>);
    const btn = screen.getByRole('button');
    btn.focus();
    expect(btn).toHaveFocus();
  });
});

describe('Button: accessibility across the variant matrix', () => {
  it('has no axe violations for every size, shape, icon-only and loading state', async () => {
    const sizes: ButtonSize[] = ['large', 'medium', 'small', 'xsmall'];
    const { container } = render(
      <>
        {sizes.map((size) => (
          <div key={size}>
            <Button size={size}>Save</Button>
            <Button size={size} shape="rounded" appearance="outlined" startIcon={<Icon />}>Add</Button>
            <Button size={size} iconOnly aria-label={`Back ${size}`}><Icon /></Button>
            <Button size={size} loading>Submit</Button>
            <Button size={size} disabled appearance="text">Disabled</Button>
          </div>
        ))}
      </>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
