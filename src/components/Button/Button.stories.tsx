import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import type { ButtonAppearance, ButtonSize, ButtonVariant } from './Button';

/** Decorative 24x24 icons for the stories. They inherit the button's text colour. */
const ChevronLeft = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 6l-6 6 6 6" />
  </svg>
);
const Plus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const ArrowRight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const SIZES: ButtonSize[] = ['large', 'medium', 'small', 'xsmall'];
const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'danger', 'info', 'positive'];
const APPEARANCES: ButtonAppearance[] = ['contained', 'outlined', 'text'];
const row = { display: 'flex', gap: 'var(--ds-space-s3)', flexWrap: 'wrap', alignItems: 'center' } as const;
const stack = { display: 'grid', gap: 'var(--ds-space-s4)' } as const;

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Save matter', variant: 'primary', appearance: 'contained', size: 'medium' },
  argTypes: {
    variant: { control: 'inline-radio', options: VARIANTS },
    appearance: { control: 'inline-radio', options: APPEARANCES, description: 'Figma "Type": Filled, Outlined, Text' },
    size: { control: 'inline-radio', options: [undefined, ...SIZES], description: 'Figma "Size". Empty = density-driven (legacy default).' },
    shape: { control: 'inline-radio', options: ['rectangular', 'rounded'], description: 'Figma "Shape"' },
    fullWidth: { control: 'boolean', description: 'Figma "Behaviour = Full Width"' },
    loading: { control: 'boolean', description: 'Figma "State = Loading"' },
    disabled: { control: 'boolean' },
    startIcon: { control: false },
    endIcon: { control: false },
  },
  parameters: {
    design: { type: 'figma', url: 'https://www.figma.com/design/ypoLWW7LJCSD860ZiiTiLJ/Design-system?node-id=1-209454' },
    docs: {
      description: {
        component:
          'Use one `contained` button per view for the main action; `outlined` for secondary actions; `text` for low-emphasis actions in dense areas. Use `danger` only for destructive actions, with a confirmation step. Do not use colour alone to signal meaning: the label must say what happens.',
      },
    },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Colour role × appearance. The original matrix, unchanged. */
export const AllVariants: Story = {
  render: () => (
    <div style={stack}>
      {APPEARANCES.map((appearance) => (
        <div key={appearance} style={row}>
          {VARIANTS.map((variant) => (
            <Button key={variant} variant={variant} appearance={appearance}>{variant}</Button>
          ))}
        </div>
      ))}
    </div>
  ),
};

/** Figma "Size": Large 44, Medium 36, Small 36, XSmall 28 (px). Use Medium by default; Large for a single page-level action; XSmall in tables and toolbars. */
export const Sizes: Story = {
  render: () => (
    <div style={stack}>
      {APPEARANCES.map((appearance) => (
        <div key={appearance} style={row}>
          {SIZES.map((size) => (
            <Button key={size} size={size} appearance={appearance}>{size}</Button>
          ))}
        </div>
      ))}
    </div>
  ),
};

/** Figma "Shape": Rectangular and Rounded (pill). */
export const Shapes: Story = {
  render: () => (
    <div style={stack}>
      {SIZES.map((size) => (
        <div key={size} style={row}>
          <Button size={size}>Rectangular</Button>
          <Button size={size} shape="rounded">Rounded</Button>
          <Button size={size} shape="rounded" appearance="outlined">Rounded</Button>
        </div>
      ))}
    </div>
  ),
};

/** Start and end icons. Icons are decorative; the label carries the meaning. */
export const WithIcons: Story = {
  render: () => (
    <div style={stack}>
      {SIZES.map((size) => (
        <div key={size} style={row}>
          <Button size={size} startIcon={<Plus />}>Add matter</Button>
          <Button size={size} appearance="outlined" endIcon={<ArrowRight />}>Next</Button>
        </div>
      ))}
    </div>
  ),
};

/** Figma "Shape = Squared". Icon-only buttons need `aria-label`: TypeScript requires it and the component warns at runtime. */
export const IconOnly: Story = {
  render: () => (
    <div style={row}>
      {SIZES.map((size) => (
        <Button key={size} size={size} iconOnly aria-label="Go back"><ChevronLeft /></Button>
      ))}
      {SIZES.map((size) => (
        <Button key={`o-${size}`} size={size} iconOnly appearance="outlined" aria-label="Go back"><ChevronLeft /></Button>
      ))}
    </div>
  ),
};

/** Figma "State = Loading". The button keeps its size and focus, ignores clicks, and says "loading" to screen readers. */
export const Loading: Story = {
  render: () => (
    <div style={stack}>
      {APPEARANCES.map((appearance) => (
        <div key={appearance} style={row}>
          {SIZES.map((size) => (
            <Button key={size} size={size} appearance={appearance} loading>Save matter</Button>
          ))}
          <Button size="medium" appearance={appearance} iconOnly loading aria-label="Refresh"><ChevronLeft /></Button>
        </div>
      ))}
    </div>
  ),
};

/** Figma "Behaviour = Full Width". For forms and narrow panels, not for page toolbars. */
export const FullWidth: Story = {
  render: () => (
    <div style={{ ...stack, maxWidth: 'calc(var(--ds-space-m3) * 9)' }}>
      {SIZES.map((size) => <Button key={size} size={size} fullWidth>Continue</Button>)}
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };
