import { useState, type CSSProperties } from 'react';
import { IconButton, SurfaceCard } from '../m3';
import { CONTACTS, SITE_CONFIG } from '../../data/site';

export function ContactsSection() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <section aria-label="Links" className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {CONTACTS.map((contact) => {
          const isCopied = copiedId === contact.id;

          return (
            <SurfaceCard
              key={contact.id}
              level="default"
              radius="xl"
              interactive
              className="flex items-center justify-between gap-3 p-5"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-secondary-container text-on-secondary-container">
                  <md-icon
                    data-filled="true"
                    style={{ '--md-icon-size': '21px' } as CSSProperties}
                  >
                    {contact.icon}
                  </md-icon>
                </span>
                <div className="min-w-0">
                  <p className="md-typescale-title-medium-emphasized m-0 text-on-surface">
                    {contact.label}
                  </p>
                  <p className="m-0 truncate font-mono text-xs text-primary">{contact.handle}</p>
                </div>
              </div>

              <div className="shrink-0">
                {contact.href ? (
                  <md-filled-tonal-icon-button
                    href={contact.href}
                    target="_blank"
                    aria-label={`Open ${contact.label}`}
                  >
                    <md-icon>north_east</md-icon>
                  </md-filled-tonal-icon-button>
                ) : contact.copyValue ? (
                  <IconButton
                    icon="content_copy"
                    selectedIcon="check"
                    ariaLabel={isCopied ? 'Copied' : `Copy ${contact.label}`}
                    title={isCopied ? 'Copied' : 'Copy'}
                    toggleable
                    checked={isCopied}
                    onClick={() => void handleCopy(contact.id, contact.copyValue!)}
                    variant="tonal"
                    widthOption="uniform"
                  />
                ) : null}
              </div>
            </SurfaceCard>
          );
        })}
      </div>

      <footer className="flex items-center justify-start px-2 pt-1 text-xs text-on-surface-variant">
        <a
          href={SITE_CONFIG.sourceRepoUrl}
          target="_blank"
          rel="noreferrer"
          data-cursor="interactive"
          className="text-on-surface-variant underline decoration-outline-variant underline-offset-4 transition-colors hover:text-primary"
        >
          MIT License
        </a>
      </footer>
    </section>
  );
}
