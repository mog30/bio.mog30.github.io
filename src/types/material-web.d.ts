import type { DetailedHTMLProps, HTMLAttributes } from 'react';

type MdElementProps<T extends HTMLElement = HTMLElement> = DetailedHTMLProps<
  HTMLAttributes<T>,
  T
> & {
  slot?: string;
};

interface MdButtonProps extends MdElementProps {
  disabled?: boolean;
  'soft-disabled'?: boolean;
  href?: string;
  target?: '' | '_blank' | '_parent' | '_self' | '_top';
  download?: string;
  'trailing-icon'?: boolean;
  'has-icon'?: boolean;
  type?: 'submit' | 'reset' | 'button';
}

interface MdIconButtonProps extends MdElementProps {
  disabled?: boolean;
  'soft-disabled'?: boolean;
  toggle?: boolean;
  selected?: boolean;
  href?: string;
  target?: '' | '_blank' | '_parent' | '_self' | '_top';
  'aria-label-selected'?: string;
}

interface MdIconProps extends MdElementProps {
  filled?: boolean;
  'data-filled'?: string;
}

interface MdRippleProps extends MdElementProps {
  disabled?: boolean;
  for?: string;
}

interface MdFocusRingProps extends MdElementProps {
  visible?: boolean;
  inward?: boolean;
  for?: string;
}

interface MdChipProps extends MdElementProps {
  label?: string;
  elevated?: boolean;
  disabled?: boolean;
  'soft-disabled'?: boolean;
  'has-icon'?: boolean;
  href?: string;
  target?: '' | '_blank' | '_parent' | '_self' | '_top';
}

interface MdFilterChipProps extends MdChipProps {
  selected?: boolean;
  removable?: boolean;
}

interface MdSliderProps extends MdElementProps {
  min?: number;
  max?: number;
  value?: number;
  step?: number;
  ticks?: boolean;
  labeled?: boolean;
  disabled?: boolean;
  'value-label'?: string;
}

interface MdDividerProps extends MdElementProps {
  inset?: boolean;
  'inset-start'?: boolean;
  'inset-end'?: boolean;
}

interface MdProgressProps extends MdElementProps {
  value?: number;
  max?: number;
  buffer?: number;
  indeterminate?: boolean;
  'four-color'?: boolean;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'md-elevated-button': MdButtonProps;
      'md-filled-button': MdButtonProps;
      'md-filled-tonal-button': MdButtonProps;
      'md-outlined-button': MdButtonProps;
      'md-text-button': MdButtonProps;

      'md-icon-button': MdIconButtonProps;
      'md-filled-icon-button': MdIconButtonProps;
      'md-filled-tonal-icon-button': MdIconButtonProps;
      'md-outlined-icon-button': MdIconButtonProps;

      'md-icon': MdIconProps;
      'md-ripple': MdRippleProps;
      'md-focus-ring': MdFocusRingProps;
      'md-elevation': MdElementProps;

      'md-chip-set': MdElementProps;
      'md-assist-chip': MdChipProps;
      'md-filter-chip': MdFilterChipProps;
      'md-suggestion-chip': MdChipProps;

      'md-slider': MdSliderProps;
      'md-divider': MdDividerProps;
      'md-linear-progress': MdProgressProps;
      'md-circular-progress': MdProgressProps;
    }
  }
}
