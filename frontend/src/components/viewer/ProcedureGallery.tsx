import { useState } from 'react';
import type { ProcedureImage } from '../../types';

export function ArchivePlate({ plate, compact = false }: { plate: ProcedureImage; compact?: boolean }) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="overflow-hidden rounded-2xl border border-gold/45 bg-cream-light">
      <a
        href={failed && plate.source_page ? plate.source_page : plate.url}
        target="_blank"
        rel="noreferrer"
        aria-label={`Open ${plate.title} in a new tab`}
        className={`grid ${compact ? 'h-44' : 'h-64'} place-items-center overflow-hidden border-b border-gold/25 bg-cream-dark p-3 focus-visible:outline-2 focus-visible:outline-dark-teal`}
      >
        {failed ? (
          <span className="text-sm font-medium text-dark-teal underline">Open image in archive</span>
        ) : (
          <img
            src={plate.url}
            alt={plate.title}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full min-h-0 w-full object-contain"
          />
        )}
      </a>
      <figcaption className="space-y-2 p-4">
        <p className="text-sm font-semibold leading-snug text-dark-teal">{plate.title}</p>
        <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-warm-brown">
          {plate.credit && <span>{plate.credit}</span>}
          {plate.license && <span>{plate.license}</span>}
          {plate.source_page && (
            <a href={plate.source_page} target="_blank" rel="noreferrer" className="font-medium text-dark-teal underline">
              Source and rights
            </a>
          )}
        </div>
      </figcaption>
    </figure>
  );
}

export function ProcedureGallery({ images }: { images: ProcedureImage[] }) {
  if (images.length === 0) return null;

  const sections = new Map<string, ProcedureImage[]>();
  for (const image of images) {
    const section = sections.get(image.category);
    if (section) section.push(image);
    else sections.set(image.category, [image]);
  }

  return (
    <section aria-labelledby="procedure-gallery-title" className="space-y-6">
      <div className="space-y-1">
        <h2 id="procedure-gallery-title" className="text-2xl font-semibold text-dark-teal">Historical image gallery</h2>
        <p className="text-sm text-warm-brown">Archival illustrations, objects, and comparisons from different periods and traditions.</p>
      </div>
      {[...sections].map(([title, plates]) => (
        <div key={title} className="space-y-3">
          <h3 className="text-lg font-semibold text-dark-teal">{title}</h3>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {plates.map((plate) => <ArchivePlate key={plate.url} plate={plate} />)}
          </div>
        </div>
      ))}
    </section>
  );
}
