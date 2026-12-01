import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import './Button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'info' | 'positive';
export type ButtonAppearance = 'contained' | 'outlined' | 'text';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Colour role. Maps to the Aderant button tokens (component.button.*). */
  variant?: ButtonVariant;
  /** Visual weight. Use one `contained` button per view for the main action. */
  appearance?: ButtonAppearance;
  /** Optional icon before the label. Decorative: give the button a text label. */
  startIcon?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Button: the Aderant button, rebuilt on tokens.
 * Every colour, size and radius comes from a `--ds-*` custom property; density comes from
 * the nearest `[data-density]` ancestor and theme from `[data-theme]`.
 */
export function Button({
  variant = 'primary',
  appearance = 'contained',
  startIcon,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      data-variant={variant}
      data-appearance={appearance}
      className={['ds-button', className].filter(Boolean).join(' ')}
      {...rest}
    >
      {startIcon ? <span className="ds-button__icon" aria-hidden="true">{startIcon}</span> : null}
      <span className="ds-button__label">{children}</span>
    </button>
  );
}
