import type { ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from 'react';
import './Button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'info' | 'positive';
export type ButtonAppearance = 'contained' | 'outlined' | 'text';
export type ButtonSize = 'large' | 'medium' | 'small' | 'xsmall';
export type ButtonShape = 'rectangular' | 'rounded';

interface CommonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Colour role. Maps to the Aderant button tokens (component.button.*). */
  variant?: ButtonVariant;
  /** Visual weight (Figma "Type": Filled, Outlined, Text). Use one `contained` button per view for the main action. */
  appearance?: ButtonAppearance;
  /**
   * Figma "Size". Omit it to keep the density-driven size (40px comfortable, 32px compact),
   * which is what every Button used before sizes existed. New code should pass a size.
   */
  size?: ButtonSize;
  /** Figma "Shape". `rounded` is the pill shape. */
  shape?: ButtonShape;
  /** Figma "Behaviour = Full Width": fill the container's width. */
  fullWidth?: boolean;
  /**
   * Figma "State = Loading". Shows a spinner, keeps the button's size and focus, ignores clicks,
   * and adds `loadingLabel` to the accessible name.
   */
  loading?: boolean;
  /** Screen-reader text added while loading. Default "loading". */
  loadingLabel?: string;
  ref?: Ref<HTMLButtonElement>;
}

interface LabelledButtonProps extends CommonProps {
  iconOnly?: false;
  /** The visible label. It is the button's accessible name, so say what happens ("Save matter"). */
  children: ReactNode;
  /** Optional icon before the label. Decorative: hidden from assistive tech. */
  startIcon?: ReactNode;
  /** Optional icon after the label. Decorative: hidden from assistive tech. */
  endIcon?: ReactNode;
}

interface IconOnlyButtonProps extends CommonProps {
  /** Figma "Shape = Squared": a square button with only an icon. Requires `aria-label`. */
  iconOnly: true;
  /** The icon. */
  children: ReactNode;
  /** Required: an icon-only button has no visible text, so this is its accessible name. */
  'aria-label': string;
  startIcon?: never;
  endIcon?: never;
}

export type ButtonProps = LabelledButtonProps | IconOnlyButtonProps;

/**
 * Button: the Aderant button, rebuilt on tokens.
 * Every colour, size and radius comes from a `--ds-*` custom property; density comes from
 * the nearest `[data-density]` ancestor and theme from `[data-theme]`.
 * Figma: component set 1:209454 (spec/figma/button.json).
 */
export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    appearance = 'contained',
    size,
    shape = 'rectangular',
    fullWidth = false,
    loading = false,
    loadingLabel = 'loading',
    iconOnly = false,
    startIcon,
    endIcon,
    className,
    children,
    type = 'button',
    onClick,
    ...rest
  } = props;

  if (process.env.NODE_ENV !== 'production' && iconOnly && !props['aria-label']) {
    console.warn('Button: an iconOnly button needs an aria-label. It has no visible text, so it has no accessible name.');
  }

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      type={type}
      data-variant={variant}
      data-appearance={appearance}
      data-size={size}
      data-shape={shape === 'rectangular' ? undefined : shape}
      data-icon-only={iconOnly || undefined}
      data-full-width={fullWidth || undefined}
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      className={['ds-button', className].filter(Boolean).join(' ')}
      onClick={handleClick}
      {...rest}
    >
      <span className="ds-button__content">
        {iconOnly ? (
          <span className="ds-button__icon" aria-hidden="true">{children}</span>
        ) : (
          <>
            {startIcon ? <span className="ds-button__icon" aria-hidden="true">{startIcon}</span> : null}
            <span className="ds-button__label">{children}</span>
            {endIcon ? <span className="ds-button__icon" aria-hidden="true">{endIcon}</span> : null}
          </>
        )}
      </span>
      {loading ? (
        <>
          <span className="ds-button__spinner" aria-hidden="true" />
          <span className="ds-visually-hidden">, {loadingLabel}</span>
        </>
      ) : null}
    </button>
  );
}
