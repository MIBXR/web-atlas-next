import {
  GlassButton,
  GlassMenu,
  GlassMenuItem,
  GlassMenuPopup,
  GlassMenuSubmenu,
  GlassMenuSubmenuPopup,
  GlassMenuSubmenuTrigger,
  GlassMenuTrigger,
  GlassProvider,
} from '@glass-hq/liquid-glass/react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { PHOTO_ASSETS, TINT_MAP, TINT_OPTIONS } from './data';
import type { TintKey } from './data';
import { MoreIcon } from './icons';

export interface DemoLook {
  appearance: 'light' | 'dark';
  setAppearance: (v: 'light' | 'dark') => void;
  material: 'regular' | 'clear';
  setMaterial: (v: 'regular' | 'clear') => void;
  tintKey: TintKey;
  setTintKey: (v: TintKey) => void;
  tint?: string;
  brightInk: boolean;
}

export function useDemoLook(pageTheme: 'light' | 'dark'): DemoLook {
  const [overrideAppearance, setOverrideAppearance] = useState<'light' | 'dark' | null>(null);
  const [material, setMaterial] = useState<'regular' | 'clear'>('regular');
  const [tintKey, setTintKey] = useState<TintKey>('none');

  // When host/page theme changes, follow it unless the user manually toggles inside this card again.
  useEffect(() => {
    setOverrideAppearance(null);
  }, [pageTheme]);

  const appearance = overrideAppearance ?? pageTheme;
  const tint = TINT_MAP[tintKey];
  const brightInk = tintKey !== 'none' || material === 'clear';

  return {
    appearance,
    setAppearance: (v) => setOverrideAppearance(v),
    material,
    setMaterial,
    tintKey,
    setTintKey,
    tint,
    brightInk,
  };
}

export function DemoFrame({
  look,
  showMaterials = true,
  showColors = true,
  showPhoto = true,
  controls,
  className = '',
  children,
}: {
  look: DemoLook;
  showMaterials?: boolean;
  showColors?: boolean;
  showPhoto?: boolean;
  controls?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`demo-frame ${look.appearance === 'dark' ? 'is-dark' : 'is-light'} ${className}`.trim()}
      style={{ colorScheme: look.appearance }}
    >
      {showPhoto && (
        <img
          className="demo-photo"
          src={look.appearance === 'dark' ? PHOTO_ASSETS.dark : PHOTO_ASSETS.light}
          alt=""
          draggable={false}
        />
      )}
      <GlassProvider material={look.material} appearance={look.appearance}>
        <div className="demo-frame-settings">
          <GlassMenu>
            <GlassMenuTrigger
              render={<GlassButton className="round-btn" />}
              aria-label="演示设置"
            >
              <MoreIcon size={18} />
            </GlassMenuTrigger>
            <GlassMenuPopup align="end" aria-label="演示设置">
              {showMaterials && (
                <GlassMenuSubmenu>
                  <GlassMenuSubmenuTrigger>材质</GlassMenuSubmenuTrigger>
                  <GlassMenuSubmenuPopup>
                    <GlassMenuItem
                      role="menuitemradio"
                      checked={look.material === 'regular'}
                      onSelect={() => look.setMaterial('regular')}
                    >
                      标准
                    </GlassMenuItem>
                    <GlassMenuItem
                      role="menuitemradio"
                      checked={look.material === 'clear'}
                      onSelect={() => look.setMaterial('clear')}
                    >
                      通透
                    </GlassMenuItem>
                  </GlassMenuSubmenuPopup>
                </GlassMenuSubmenu>
              )}
              {showColors && (
                <GlassMenuSubmenu>
                  <GlassMenuSubmenuTrigger>着色</GlassMenuSubmenuTrigger>
                  <GlassMenuSubmenuPopup>
                    {TINT_OPTIONS.map((opt) => (
                      <GlassMenuItem
                        key={opt.key}
                        role="menuitemradio"
                        checked={look.tintKey === opt.key}
                        icon={
                          opt.color ? (
                            <span
                              className="swatch-dot"
                              style={{ background: opt.color }}
                              aria-hidden="true"
                            />
                          ) : undefined
                        }
                        onSelect={() => look.setTintKey(opt.key)}
                      >
                        {opt.label}
                      </GlassMenuItem>
                    ))}
                  </GlassMenuSubmenuPopup>
                </GlassMenuSubmenu>
              )}
              <GlassMenuSubmenu>
                <GlassMenuSubmenuTrigger>外观</GlassMenuSubmenuTrigger>
                <GlassMenuSubmenuPopup>
                  <GlassMenuItem
                    role="menuitemradio"
                    checked={look.appearance === 'light'}
                    onSelect={() => look.setAppearance('light')}
                  >
                    浅色
                  </GlassMenuItem>
                  <GlassMenuItem
                    role="menuitemradio"
                    checked={look.appearance === 'dark'}
                    onSelect={() => look.setAppearance('dark')}
                  >
                    深色
                  </GlassMenuItem>
                </GlassMenuSubmenuPopup>
              </GlassMenuSubmenu>
            </GlassMenuPopup>
          </GlassMenu>
        </div>

        <div className="demo-stage-center">{children}</div>

        {controls && <div className="demo-frame-controls">{controls}</div>}
      </GlassProvider>
    </div>
  );
}
