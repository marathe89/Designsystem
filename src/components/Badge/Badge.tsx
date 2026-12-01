import type { HTMLAttributes, Ref } from 'react';
import '../../styles/base.css';
import './Badge.css';

export type BadgeStatus = 'default' | 'info' | 'success' | 'warning' | 'error';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Status colour. Never the only signal: the text must say it too. */
  status?: BadgeStatus;
  /**
   * Extra words for screen readers when the visible text is not enough,
   * e.g. a count "3" read as "3 unread".
   */
  srLabel?: string;
  ref?: Ref<HTMLSpanElement>;
}

/** Badge: a compact status or count label, from the Aderant status tokens. */
export function Badge({ status = 'default', srLabel, className, children, ...rest }: BadgeProps) {
  return (
    <span data-status={status} className={['ds-badge', className].filter(Boolean).join(' ')} {...rest}>
      <span aria-hidden={srLabel ? true : undefined}>{children}</span>
      {srLabel ? <span className="ds-visually-hidden">{srLabel}</span> : null}
    </span>
  );
}
