import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, ImageOff } from 'lucide-react';
import type { DravyaPhoto } from '../../data/dravyaCatalog';

export function DravyaPhotoCard({ photo, to }: { photo: DravyaPhoto; to?: string }) {
  const [failed, setFailed] = useState(false);

  const image = (
    <div className="relative block aspect-square bg-cream-dark">
      {failed ? (
        <span className="grid h-full place-content-center justify-items-center gap-2 p-3 text-center text-sm text-dark-teal">
          <ImageOff className="h-5 w-5" /> Image unavailable
        </span>
      ) : (
        <img src={photo.url} alt={photo.title} loading="lazy" decoding="async" onError={() => setFailed(true)} className="h-full w-full object-contain" />
      )}
    </div>
  );
  const caption = (
    <div className="space-y-1 p-3">
      <p className="text-sm font-semibold text-dark-teal">{photo.title}</p>
      <p className="break-words text-xs text-warm-brown">{photo.credit} · {photo.license}</p>
    </div>
  );
  const icon = "absolute right-2 top-2 h-6 w-6 rounded-md bg-cream-light p-1 text-dark-teal shadow";
  return (
    <figure className="relative overflow-hidden rounded-xl border border-gold/40 bg-cream-light focus-within:border-saffron hover:border-saffron">
      {to ? (
        <>
          <Link to={to} className="block" aria-label={`Open ingredient details for ${photo.title}`}>{image}{caption}<ArrowUpRight aria-hidden="true" className={icon} /></Link>
          <a href={photo.source} target="_blank" rel="noreferrer" className="inline-block px-3 pb-3 text-xs text-dark-teal underline">Image source</a>
        </>
      ) : (
        <>
          <a href={photo.source} target="_blank" rel="noreferrer" className="block" aria-label={`View source for ${photo.title}`}>{image}<ExternalLink aria-hidden="true" className={icon} /></a>
          <figcaption>{caption}</figcaption>
        </>
      )}
    </figure>
  );
}
