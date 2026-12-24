import '@fontsource-variable/inter';
import '@fontsource-variable/geist-mono';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { preloadGlassEngine } from '@moerat/liquid-glass/react';
import { App } from './AppBridge';
import { keepAnimationsFast } from './upstream/apps/site/src/rate';
import { startTheme } from './theme-bridge';
import './upstream/apps/site/src/styles.css';
import './atlas-overrides.css';

preloadGlassEngine();
startTheme();
keepAnimationsFast();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
