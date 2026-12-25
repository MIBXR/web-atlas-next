import './asset-url';
import React, { Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import Home from '../upstream/docs/src/app/page';
import ShadersLayout from '../upstream/docs/src/app/(shaders)/layout';
import { SavePreviousPathname } from '../upstream/docs/src/components/save-previous-pathname';

import ColorPanelsPage from '../upstream/docs/src/app/(shaders)/color-panels/page';
import DitheringPage from '../upstream/docs/src/app/(shaders)/dithering/page';
import DotGridPage from '../upstream/docs/src/app/(shaders)/dot-grid/page';
import DotOrbitPage from '../upstream/docs/src/app/(shaders)/dot-orbit/page';
import FlutedGlassPage from '../upstream/docs/src/app/(shaders)/fluted-glass/page';
import GemSmokePage from '../upstream/docs/src/app/(shaders)/gem-smoke/page';
import GodRaysPage from '../upstream/docs/src/app/(shaders)/god-rays/page';
import GrainGradientPage from '../upstream/docs/src/app/(shaders)/grain-gradient/page';
import HalftoneCmykPage from '../upstream/docs/src/app/(shaders)/halftone-cmyk/page';
import HalftoneDotsPage from '../upstream/docs/src/app/(shaders)/halftone-dots/page';
import HeatmapPage from '../upstream/docs/src/app/(shaders)/heatmap/page';
import ImageDitheringPage from '../upstream/docs/src/app/(shaders)/image-dithering/page';
import LensDistortionPage from '../upstream/docs/src/app/(shaders)/lens-distortion/page';
import LiquidMetalPage from '../upstream/docs/src/app/(shaders)/liquid-metal/page';
import MeshGradientPage from '../upstream/docs/src/app/(shaders)/mesh-gradient/page';
import MetaballsPage from '../upstream/docs/src/app/(shaders)/metaballs/page';
import NeuroNoisePage from '../upstream/docs/src/app/(shaders)/neuro-noise/page';
import PaperTexturePage from '../upstream/docs/src/app/(shaders)/paper-texture/page';
import PerlinNoisePage from '../upstream/docs/src/app/(shaders)/perlin-noise/page';
import PulsingBorderPage from '../upstream/docs/src/app/(shaders)/pulsing-border/page';
import SimplexNoisePage from '../upstream/docs/src/app/(shaders)/simplex-noise/page';
import SmokeRingPage from '../upstream/docs/src/app/(shaders)/smoke-ring/page';
import SpiralPage from '../upstream/docs/src/app/(shaders)/spiral/page';
import StaticMeshGradientPage from '../upstream/docs/src/app/(shaders)/static-mesh-gradient/page';
import StaticRadialGradientPage from '../upstream/docs/src/app/(shaders)/static-radial-gradient/page';
import SwirlPage from '../upstream/docs/src/app/(shaders)/swirl/page';
import VoronoiPage from '../upstream/docs/src/app/(shaders)/voronoi/page';
import WarpPage from '../upstream/docs/src/app/(shaders)/warp/page';
import WaterPage from '../upstream/docs/src/app/(shaders)/water/page';
import WavesPage from '../upstream/docs/src/app/(shaders)/waves/page';

import {
  demoIdToRoute,
  getPathname,
  readInitialRoute,
  routeToDemoId,
  routeToHref,
  setReportHandler,
  setRouteInternal,
  type ShaderId,
} from './router';
import { usePathname } from './next-navigation';

const PAGE_MAP: Record<ShaderId, React.ComponentType> = {
  'color-panels': ColorPanelsPage,
  dithering: DitheringPage,
  'dot-grid': DotGridPage,
  'dot-orbit': DotOrbitPage,
  'fluted-glass': FlutedGlassPage,
  'gem-smoke': GemSmokePage,
  'god-rays': GodRaysPage,
  'grain-gradient': GrainGradientPage,
  'halftone-cmyk': HalftoneCmykPage,
  'halftone-dots': HalftoneDotsPage,
  heatmap: HeatmapPage,
  'image-dithering': ImageDitheringPage,
  'lens-distortion': LensDistortionPage,
  'liquid-metal': LiquidMetalPage,
  'mesh-gradient': MeshGradientPage,
  metaballs: MetaballsPage,
  'neuro-noise': NeuroNoisePage,
  'paper-texture': PaperTexturePage,
  'perlin-noise': PerlinNoisePage,
  'pulsing-border': PulsingBorderPage,
  'simplex-noise': SimplexNoisePage,
  'smoke-ring': SmokeRingPage,
  spiral: SpiralPage,
  'static-mesh-gradient': StaticMeshGradientPage,
  'static-radial-gradient': StaticRadialGradientPage,
  swirl: SwirlPage,
  voronoi: VoronoiPage,
  warp: WarpPage,
  water: WaterPage,
  waves: WavesPage,
};

const TITLE_MAP: Record<ShaderId, string> = {
  'color-panels': 'Color Panels',
  dithering: 'Dithering',
  'dot-grid': 'Dot Grid',
  'dot-orbit': 'Dot Orbit',
  'fluted-glass': 'Fluted Glass',
  'gem-smoke': 'Gem Smoke',
  'god-rays': 'God Rays',
  'grain-gradient': 'Grain Gradient',
  'halftone-cmyk': 'Halftone CMYK',
  'halftone-dots': 'Halftone Dots',
  heatmap: 'Heatmap',
  'image-dithering': 'Image Dithering',
  'lens-distortion': 'Lens Distortion',
  'liquid-metal': 'Liquid Metal',
  'mesh-gradient': 'Mesh Gradient',
  metaballs: 'Metaballs',
  'neuro-noise': 'Neuro Noise',
  'paper-texture': 'Paper Texture',
  'perlin-noise': 'Perlin Noise',
  'pulsing-border': 'Pulsing Border',
  'simplex-noise': 'Simplex Noise',
  'smoke-ring': 'Smoke Ring',
  spiral: 'Spiral',
  'static-mesh-gradient': 'Static Mesh Gradient',
  'static-radial-gradient': 'Static Radial Gradient',
  swirl: 'Swirl',
  voronoi: 'Voronoi',
  warp: 'Warp',
  water: 'Water',
  waves: 'Waves',
};

class ShaderErrorBoundary extends Component<{ resetKey: string; children: ReactNode }, { hasError: boolean; message: string }> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'WebGL2 initialization failed.' };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      const slug = this.props.resetKey.replace(/^\/+/, '');
      return (
        <div className="my-24 flex flex-col gap-16 rounded-xl bg-backplate-1 p-24">
          <div className="text-xl font-medium">WebGL2 不可用或初始化失败</div>
          <p className="text-base text-current/70">
            Paper Shaders 需要浏览器支持 WebGL2 渲染上下文。当前环境报错：{this.state.message}
          </p>
          {slug && slug in PAGE_MAP && (
            <img
              src={`assets/shaders/${slug}.webp`}
              alt={`${slug} static preview`}
              className="aspect-4/3 max-w-480 rounded-lg object-cover"
            />
          )}
          <div>
            <button
              type="button"
              className="cursor-pointer rounded-md bg-backplate-2 px-16 py-8 text-sm hover:bg-backplate-3"
              onClick={() => this.setState({ hasError: false, message: '' })}
            >
              重试初始化
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function updateDocumentTitle(pathname: string) {
  const id = routeToDemoId(pathname);
  if (id === 'overview') {
    document.title = 'Paper Shaders – Ultra-fast zero-dependency shaders';
  } else {
    const label = TITLE_MAP[id as ShaderId] ?? id;
    document.title = `${label} · Paper Shaders`;
  }
}

function App() {
  const pathname = usePathname();
  updateDocumentTitle(pathname);

  const slug = pathname.replace(/^\/+/, '') as ShaderId;
  const ShaderPage = slug && slug in PAGE_MAP ? PAGE_MAP[slug] : null;

  return (
    <div className="isolate min-h-dvh bg-background">
      <div
        // @ts-expect-error inert attribute supported in modern browsers
        inert=""
        className="absolute top-0 right-0 left-0 -z-1 h-800 bg-linear-to-b from-header"
      />
      {ShaderPage ? (
        <ShadersLayout>
          <ShaderErrorBoundary resetKey={pathname}>
            <ShaderPage key={pathname} />
          </ShaderErrorBoundary>
        </ShadersLayout>
      ) : (
        <ShaderErrorBoundary resetKey="/">
          <Home />
        </ShaderErrorBoundary>
      )}
      <SavePreviousPathname />
    </div>
  );
}

interface AtlasEmbedDemoApi {
  hosted: boolean;
  connect: (opts: {
    read: () => { id: string; href: string };
    select: (target: { id?: string; query?: Record<string, string> }) => boolean;
  }) => { report: (state: { id: string; href: string }) => void };
}

const mount = document.getElementById('app')!;
const root = createRoot(mount);
flushSync(() => root.render(<App />));

const bridge = (window as unknown as { AtlasEmbedDemo?: AtlasEmbedDemoApi }).AtlasEmbedDemo;
if (bridge) {
  const connection = bridge.connect({
    read: () => {
      const p = getPathname();
      return { id: routeToDemoId(p), href: routeToHref(p) };
    },
    select: (target) => {
      const requested = target?.query?.demo ?? target?.id ?? 'overview';
      const nextRoute = demoIdToRoute(requested);
      if (requested !== 'overview' && nextRoute === '/') return false;
      let ok = false;
      flushSync(() => {
        ok = setRouteInternal(nextRoute, { report: false, scrollTop: true });
      });
      return ok;
    },
  });

  setReportHandler((pathname) => {
    connection.report({ id: routeToDemoId(pathname), href: routeToHref(pathname) });
  });

  if (!bridge.hosted) {
    window.addEventListener('popstate', () => {
      setRouteInternal(readInitialRoute(), { report: false, scrollTop: false });
    });
  }
}
