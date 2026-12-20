import {
  argbFromHex,
  Hct,
  hexFromArgb,
  MaterialDynamicColors,
  SchemeExpressive,
  SchemeTonalSpot,
  TonalPalette,
  type DynamicScheme,
} from '@material/material-color-utilities';

export type AccentId = 'amber' | 'cobalt' | 'rose' | 'matcha' | 'ochre';
export type SurfaceMode = 'dark' | 'amoled' | 'light';
export type SchemeVariant = 'tonalSpot' | 'expressive';

export interface AccentPreset {
  id: AccentId;
  seed: string;
  label: string;
  variant: SchemeVariant;
}

/**
 * Clean abstract color accents (K-ON! inspired seeds without character labels).
 */
export const ACCENT_PRESETS: Record<AccentId, AccentPreset> = {
  amber: {
    id: 'amber',
    seed: '#D97724',
    label: 'Amber',
    variant: 'tonalSpot',
  },
  cobalt: {
    id: 'cobalt',
    seed: '#5C7DB3',
    label: 'Cobalt',
    variant: 'tonalSpot',
  },
  rose: {
    id: 'rose',
    seed: '#C8566B',
    label: 'Rose',
    variant: 'tonalSpot',
  },
  matcha: {
    id: 'matcha',
    seed: '#6F9954',
    label: 'Matcha',
    variant: 'tonalSpot',
  },
  ochre: {
    id: 'ochre',
    seed: '#C9961A',
    label: 'Ochre',
    variant: 'expressive',
  },
};

export interface MaterialColorTokens {
  [cssVar: string]: string;
}

const dynamicColors = new MaterialDynamicColors();

/**
 * Generates an official Material 3 color scheme using `@material/material-color-utilities`
 * (`specVersion: '2025'`) with three surface modes:
 * - `dark`: slightly lifted warm dark surfaces for comfortable depth
 * - `amoled`: true #000000 backdrop with deep OLED containers
 * - `light`: full HCT 2025 light theme
 */
export function buildColorTokens(
  seedHex: string,
  surfaceMode: SurfaceMode = 'dark',
  variant: SchemeVariant = 'tonalSpot',
  contrastLevel = 0,
): MaterialColorTokens {
  const isDark = surfaceMode !== 'light';
  const sourceHct = Hct.fromInt(argbFromHex(seedHex));
  const scheme: DynamicScheme =
    variant === 'expressive'
      ? new SchemeExpressive(sourceHct, isDark, contrastLevel, '2025')
      : new SchemeTonalSpot(sourceHct, isDark, contrastLevel, '2025');

  const get = (color: ReturnType<MaterialDynamicColors['primary']>) =>
    hexFromArgb(color.getArgb(scheme));

  const neutral = TonalPalette.fromHueAndChroma(
    scheme.neutralPalette.hue,
    scheme.neutralPalette.chroma,
  );
  const tone = (t: number) => hexFromArgb(neutral.tone(t));

  // Tune dark vs AMOLED surface steps cleanly using the scheme's own HCT neutral palette
  let surfaceOverrides: Record<string, string> = {};
  if (surfaceMode === 'dark') {
    // Slightly lighter, warmer dark backdrop & layered tonal cards
    surfaceOverrides = {
      '--md-sys-color-background': tone(11),
      '--md-sys-color-surface': tone(11),
      '--md-sys-color-surface-dim': tone(10),
      '--md-sys-color-surface-container-lowest': tone(9),
      '--md-sys-color-surface-container-low': tone(13),
      '--md-sys-color-surface-container': tone(16),
      '--md-sys-color-surface-container-high': tone(20),
      '--md-sys-color-surface-container-highest': tone(25),
    };
  } else if (surfaceMode === 'amoled') {
    surfaceOverrides = {
      '--md-sys-color-background': '#000000',
      '--md-sys-color-surface': '#000000',
      '--md-sys-color-surface-dim': '#000000',
      '--md-sys-color-surface-container-lowest': '#000000',
      '--md-sys-color-surface-container-low': tone(5),
      '--md-sys-color-surface-container': tone(8),
      '--md-sys-color-surface-container-high': tone(12),
      '--md-sys-color-surface-container-highest': tone(17),
    };
  }

  return {
    '--md-sys-color-background': get(dynamicColors.background()),
    '--md-sys-color-on-background': get(dynamicColors.onBackground()),

    '--md-sys-color-surface': get(dynamicColors.surface()),
    '--md-sys-color-surface-dim': get(dynamicColors.surfaceDim()),
    '--md-sys-color-surface-bright': get(dynamicColors.surfaceBright()),
    '--md-sys-color-surface-container-lowest': get(dynamicColors.surfaceContainerLowest()),
    '--md-sys-color-surface-container-low': get(dynamicColors.surfaceContainerLow()),
    '--md-sys-color-surface-container': get(dynamicColors.surfaceContainer()),
    '--md-sys-color-surface-container-high': get(dynamicColors.surfaceContainerHigh()),
    '--md-sys-color-surface-container-highest': get(dynamicColors.surfaceContainerHighest()),
    '--md-sys-color-on-surface': get(dynamicColors.onSurface()),
    '--md-sys-color-surface-variant': get(dynamicColors.surfaceVariant()),
    '--md-sys-color-on-surface-variant': get(dynamicColors.onSurfaceVariant()),

    '--md-sys-color-outline': get(dynamicColors.outline()),
    '--md-sys-color-outline-variant': get(dynamicColors.outlineVariant()),
    '--md-sys-color-shadow': get(dynamicColors.shadow()),
    '--md-sys-color-scrim': get(dynamicColors.scrim()),
    '--md-sys-color-surface-tint': get(dynamicColors.surfaceTint()),

    '--md-sys-color-inverse-surface': get(dynamicColors.inverseSurface()),
    '--md-sys-color-inverse-on-surface': get(dynamicColors.inverseOnSurface()),
    '--md-sys-color-inverse-primary': get(dynamicColors.inversePrimary()),

    '--md-sys-color-primary': get(dynamicColors.primary()),
    '--md-sys-color-on-primary': get(dynamicColors.onPrimary()),
    '--md-sys-color-primary-container': get(dynamicColors.primaryContainer()),
    '--md-sys-color-on-primary-container': get(dynamicColors.onPrimaryContainer()),
    '--md-sys-color-primary-fixed': get(dynamicColors.primaryFixed()),
    '--md-sys-color-primary-fixed-dim': get(dynamicColors.primaryFixedDim()),
    '--md-sys-color-on-primary-fixed': get(dynamicColors.onPrimaryFixed()),
    '--md-sys-color-on-primary-fixed-variant': get(dynamicColors.onPrimaryFixedVariant()),

    '--md-sys-color-secondary': get(dynamicColors.secondary()),
    '--md-sys-color-on-secondary': get(dynamicColors.onSecondary()),
    '--md-sys-color-secondary-container': get(dynamicColors.secondaryContainer()),
    '--md-sys-color-on-secondary-container': get(dynamicColors.onSecondaryContainer()),
    '--md-sys-color-secondary-fixed': get(dynamicColors.secondaryFixed()),
    '--md-sys-color-secondary-fixed-dim': get(dynamicColors.secondaryFixedDim()),
    '--md-sys-color-on-secondary-fixed': get(dynamicColors.onSecondaryFixed()),
    '--md-sys-color-on-secondary-fixed-variant': get(dynamicColors.onSecondaryFixedVariant()),

    '--md-sys-color-tertiary': get(dynamicColors.tertiary()),
    '--md-sys-color-on-tertiary': get(dynamicColors.onTertiary()),
    '--md-sys-color-tertiary-container': get(dynamicColors.tertiaryContainer()),
    '--md-sys-color-on-tertiary-container': get(dynamicColors.onTertiaryContainer()),
    '--md-sys-color-tertiary-fixed': get(dynamicColors.tertiaryFixed()),
    '--md-sys-color-tertiary-fixed-dim': get(dynamicColors.tertiaryFixedDim()),
    '--md-sys-color-on-tertiary-fixed': get(dynamicColors.onTertiaryFixed()),
    '--md-sys-color-on-tertiary-fixed-variant': get(dynamicColors.onTertiaryFixedVariant()),

    '--md-sys-color-error': get(dynamicColors.error()),
    '--md-sys-color-on-error': get(dynamicColors.onError()),
    '--md-sys-color-error-container': get(dynamicColors.errorContainer()),
    '--md-sys-color-on-error-container': get(dynamicColors.onErrorContainer()),

    ...surfaceOverrides,
  };
}

export function applyMaterialTheme(
  accentId: AccentId = 'amber',
  surfaceMode: SurfaceMode = 'dark',
): MaterialColorTokens {
  const preset = ACCENT_PRESETS[accentId];
  const tokens = buildColorTokens(preset.seed, surfaceMode, preset.variant);

  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.dataset.surfaceMode = surfaceMode;
    root.style.colorScheme = surfaceMode === 'light' ? 'light' : 'dark';
    root.classList.toggle('dark', surfaceMode !== 'light');

    for (const [key, value] of Object.entries(tokens)) {
      root.style.setProperty(key, value);
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta && tokens['--md-sys-color-background']) {
      themeMeta.setAttribute('content', tokens['--md-sys-color-background']);
    }
  }

  return tokens;
}
