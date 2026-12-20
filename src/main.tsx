import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initMaterialWeb } from './design/registerMaterialWeb';
import {
  ACCENT_PRESETS,
  applyMaterialTheme,
  type AccentId,
  type SurfaceMode,
} from './design/theme';
import './index.css';
import App from './App';

initMaterialWeb();

const savedAccent =
  typeof window !== 'undefined'
    ? (window.localStorage.getItem('mog30_accent') as AccentId | null)
    : null;
const savedMode =
  typeof window !== 'undefined'
    ? (window.localStorage.getItem('mog30_surface_mode') as SurfaceMode | null)
    : null;

const initialAccent: AccentId =
  savedAccent && savedAccent in ACCENT_PRESETS ? savedAccent : 'amber';
const initialMode: SurfaceMode =
  savedMode === 'dark' || savedMode === 'amoled' || savedMode === 'light' ? savedMode : 'dark';

applyMaterialTheme(initialAccent, initialMode);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
