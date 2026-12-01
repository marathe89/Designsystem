import * as RadixTabs from '@radix-ui/react-tabs';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Badge, type BadgeStatus } from '../Badge/Badge';
import './Tabs.css';

/**
 * Tabs: Aderant's customised Tabs, rebuilt on Radix's accessible headless primitive.
 * Radix provides keyboard support (arrow keys, Home/End), roving focus and ARIA roles;
 * this layer adds the Aderant look and the badge slot from the Figma variant set.
 *
 * Compose it: <Tabs.Root> <Tabs.List> <Tabs.Trigger/> </Tabs.List> <Tabs.Content/> </Tabs.Root>
 */
function Root({ className, ...props }: ComponentPropsWithRef<typeof RadixTabs.Root>) {
  return <RadixTabs.Root className={['ds-tabs', className].filter(Boolean).join(' ')} {...props} />;
}

export interface TabsListProps extends ComponentPropsWithRef<typeof RadixTabs.List> {
  /** Indicator style from the Aderant variant set. */
  indicator?: 'line' | 'none';
}

function List({ indicator = 'line', className, ...props }: TabsListProps) {
  return <RadixTabs.List data-indicator={indicator} className={['ds-tabs__list', className].filter(Boolean).join(' ')} {...props} />;
}

export interface TabsTriggerProps extends ComponentPropsWithRef<typeof RadixTabs.Trigger> {
  /** Optional count or status shown after the label. */
  badge?: ReactNode;
  badgeStatus?: BadgeStatus;
  /** Screen-reader wording for the badge, e.g. "3 open items". */
  badgeLabel?: string;
}

function Trigger({ badge, badgeStatus = 'info', badgeLabel, className, children, ...props }: TabsTriggerProps) {
  return (
    <RadixTabs.Trigger className={['ds-tabs__trigger', className].filter(Boolean).join(' ')} {...props}>
      <span className="ds-tabs__label">{children}</span>
      {badge !== undefined ? <Badge status={badgeStatus} srLabel={badgeLabel}>{badge}</Badge> : null}
    </RadixTabs.Trigger>
  );
}

function Content({ className, ...props }: ComponentPropsWithRef<typeof RadixTabs.Content>) {
  return <RadixTabs.Content className={['ds-tabs__content', className].filter(Boolean).join(' ')} {...props} />;
}

export const Tabs = { Root, List, Trigger, Content };
