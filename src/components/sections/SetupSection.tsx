import type { CSSProperties } from 'react';
import { SurfaceCard } from '../m3';
import { PC_SPECS, PHONES } from '../../data/site';

export function SetupSection() {
  return (
    <section aria-label="Setup" className="flex flex-col gap-4">
      <SurfaceCard level="default" radius="xl" className="p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <md-icon
            className="text-primary"
            data-filled="true"
            style={{ '--md-icon-size': '20px' } as CSSProperties}
          >
            computer
          </md-icon>
          <h2 className="md-typescale-title-medium-emphasized m-0 text-on-surface">PC</h2>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {PC_SPECS.map((spec) => (
            <div
              key={spec.key}
              className={`flex items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 ${
                spec.highlight
                  ? 'bg-primary-container/60 text-on-primary-container sm:col-span-2'
                  : 'bg-surface-container-high text-on-surface'
              }`}
            >
              <span className="flex items-center gap-2 font-mono text-xs text-on-surface-variant">
                <md-icon style={{ '--md-icon-size': '16px' } as CSSProperties}>{spec.icon}</md-icon>
                <span>{spec.key}</span>
              </span>
              <span className="truncate font-mono text-xs font-medium tnum">{spec.value}</span>
            </div>
          ))}
        </div>

        <md-divider className="my-5" />

        <div className="mb-3.5 flex items-center gap-2.5">
          <md-icon
            className="text-primary"
            data-filled="true"
            style={{ '--md-icon-size': '20px' } as CSSProperties}
          >
            smartphone
          </md-icon>
          <h2 className="md-typescale-title-medium-emphasized m-0 text-on-surface">Phones</h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {PHONES.map((phone) => (
            <div
              key={phone.id}
              className="flex flex-col gap-1.5 rounded-lg bg-surface-container-high p-3.5"
            >
              <span className="md-typescale-label-large-emphasized text-on-surface">
                {phone.name}
              </span>
              <span className="font-mono text-xs text-primary">{phone.rom}</span>
              <span className="font-mono text-xs text-on-surface-variant">
                {phone.rootAndKernel}
              </span>
            </div>
          ))}
        </div>
      </SurfaceCard>
    </section>
  );
}
