import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { cursorSpring, MotionScheme } from '../../design/motionScheme';

const INTERACTIVE_SELECTOR = [
  'a',
  'button',
  'input',
  'textarea',
  'select',
  '[role="button"]',
  '[role="radio"]',
  '[data-cursor="interactive"]',
  'md-elevated-button',
  'md-filled-button',
  'md-filled-tonal-button',
  'md-outlined-button',
  'md-text-button',
  'md-icon-button',
  'md-filled-icon-button',
  'md-filled-tonal-icon-button',
  'md-outlined-icon-button',
  'md-assist-chip',
  'md-filter-chip',
  'md-suggestion-chip',
  'md-slider',
].join(', ');

let shadowCursorSheet: CSSStyleSheet | null = null;

function getShadowCursorSheet(): CSSStyleSheet | null {
  if (typeof CSSStyleSheet === 'undefined') return null;
  if (!shadowCursorSheet) {
    shadowCursorSheet = new CSSStyleSheet();
    shadowCursorSheet.replaceSync(':host, *, *::before, *::after { cursor: none !important; }');
  }
  return shadowCursorSheet;
}

function applyShadowCursorHide(root: ParentNode, enable: boolean) {
  const sheet = getShadowCursorSheet();
  if (!sheet) return;

  const visit = (node: Element) => {
    if (node.shadowRoot) {
      const sheets = node.shadowRoot.adoptedStyleSheets;
      const has = sheets.includes(sheet);
      if (enable && !has) {
        node.shadowRoot.adoptedStyleSheets = [...sheets, sheet];
      } else if (!enable && has) {
        node.shadowRoot.adoptedStyleSheets = sheets.filter((s) => s !== sheet);
      }
      // Recurse into nested shadow DOM (e.g. md-ripple / md-focus-ring inside md-button)
      node.shadowRoot.querySelectorAll('*').forEach(visit);
    }
  };

  root.querySelectorAll('*').forEach(visit);
}

/**
 * Viscous spring-driven dot cursor for fine pointer devices.
 * Injects a shared adoptedStyleSheet into all Shadow DOM roots (including `@material/web`)
 * so the native OS pointer NEVER pops out over buttons, sliders, or chips.
 */
export function CustomCursor() {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const dotX = useSpring(rawX, cursorSpring);
  const dotY = useSpring(rawY, cursorSpring);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }

    const mq = window.matchMedia('(pointer: fine)');
    const syncPointerMode = () => setEnabled(mq.matches);
    syncPointerMode();
    mq.addEventListener('change', syncPointerMode);
    return () => mq.removeEventListener('change', syncPointerMode);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('custom-cursor-active');
      applyShadowCursorHide(document, false);
      return;
    }

    document.documentElement.classList.add('custom-cursor-active');
    applyShadowCursorHide(document, true);

    // Keep newly mounted `@material/web` shadow roots cursor-hidden too
    const observer = new MutationObserver(() => {
      applyShadowCursorHide(document, true);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      setVisible(true);

      const target = event.target as HTMLElement | null;
      setHoveringInteractive(Boolean(target?.closest(INTERACTIVE_SELECTOR)));
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('custom-cursor-active');
      applyShadowCursorHide(document, false);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  const size = pressed ? 14 : hoveringInteractive ? 26 : 10;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: dotX,
        y: dotY,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        width: size,
        height: size,
        opacity: visible ? 1 : 0,
        backgroundColor: hoveringInteractive
          ? 'color-mix(in srgb, var(--md-sys-color-primary) 22%, transparent)'
          : 'var(--md-sys-color-primary)',
        borderColor: hoveringInteractive
          ? 'var(--md-sys-color-primary)'
          : 'rgba(0, 0, 0, 0)',
      }}
      transition={{
        width: MotionScheme.expressive.fastSpatial,
        height: MotionScheme.expressive.fastSpatial,
        opacity: MotionScheme.expressive.fastEffects,
        backgroundColor: MotionScheme.expressive.fastEffects,
        borderColor: MotionScheme.expressive.fastEffects,
      }}
      className="pointer-events-none fixed left-0 top-0 z-[100] rounded-full border-[1.5px]"
    />
  );
}
