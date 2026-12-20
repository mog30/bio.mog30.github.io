/**
 * Registers the official `@material/web` custom elements and adopts the official
 * Material typescale stylesheet (`docs/quick-start.md` & `docs/theming/typography.md`).
 */
import { styles as typescaleStyles } from '@material/web/typography/md-typescale-styles.js';

import '@material/web/button/elevated-button.js';
import '@material/web/button/filled-button.js';
import '@material/web/button/filled-tonal-button.js';
import '@material/web/button/outlined-button.js';
import '@material/web/button/text-button.js';

import '@material/web/iconbutton/icon-button.js';
import '@material/web/iconbutton/filled-icon-button.js';
import '@material/web/iconbutton/filled-tonal-icon-button.js';
import '@material/web/iconbutton/outlined-icon-button.js';

import '@material/web/icon/icon.js';
import '@material/web/ripple/ripple.js';
import '@material/web/focus/md-focus-ring.js';
import '@material/web/elevation/elevation.js';

import '@material/web/chips/chip-set.js';
import '@material/web/chips/assist-chip.js';
import '@material/web/chips/filter-chip.js';
import '@material/web/chips/suggestion-chip.js';

import '@material/web/slider/slider.js';
import '@material/web/divider/divider.js';
import '@material/web/progress/linear-progress.js';
import '@material/web/progress/circular-progress.js';

let adopted = false;

export function initMaterialWeb() {
  if (adopted || typeof document === 'undefined') return;
  if (typescaleStyles.styleSheet) {
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, typescaleStyles.styleSheet];
  }
  adopted = true;
}
