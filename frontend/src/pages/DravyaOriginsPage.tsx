import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, MapPin } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDravyaPhotos } from '../api/dravyaPhotos';
import { Badge } from '../components/ui/Badge';
import { SectionHeader } from '../components/ui/SectionHeader';
import { DravyaPhotoCard } from '../components/viewer/DravyaPhotoCard';
import { plantDravyas, type DravyaPhoto } from '../data/dravyaCatalog';
import { boundarySource, height, loadBoundaries, project, width } from '../data/southAsiaMap';

export default function DravyaOriginsPage() {
  const [params, setParams] = useSearchParams();
  const [selected, setSelected] = useState('');
  const item = plantDravyas.find((plant) => plant.slug === params.get('plant')) ?? plantDravyas[0];
  const { data: photos = [], isLoading, isError } = useDravyaPhotos(item, true);
  const { data: boundaries, isError: mapError } = useQuery({
    queryKey: ['south-asia-country-boundaries'],
    queryFn: loadBoundaries,
    staleTime: Infinity,
    retry: 1,
  });
  const markers = [
    ...(item.regions ?? []).map(([label, lon, lat]) => ({ id: label, label, point: [lon, lat] as [number, number], photo: undefined as DravyaPhoto | undefined })),
    ...photos.flatMap((photo) => photo.coordinates ? [{
      id: photo.id, label: photo.place ?? 'India field observation', point: photo.coordinates, photo,
    }] : []),
  ].filter(({ point }) => {
    const [x, y] = project(point);
    return x > 0 && x < width && y > 0 && y < height;
  });
  const marker = markers.find((point) => point.id === selected);

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Dravya geography" title="Where does this medicine come from?"
        subtitle="Explore documented habitat, representative growing regions and photographed plant observations in India."
        action={<Link to="/plants" className="inline-flex items-center gap-2 text-sm font-semibold text-dark-teal"><ArrowLeft className="h-4 w-4" /> All dravyas</Link>} />
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gold/45 bg-cream-light p-4">
        <label htmlFor="origin-plant" className="text-sm font-semibold text-dark-teal">Select a plant</label>
        <select id="origin-plant" value={item.slug} onChange={(event) => { setSelected(''); setParams({ plant: event.target.value }, { replace: true }); }}
          className="rounded-xl border border-gold/45 bg-cream px-3 py-2 text-sm text-dark-teal">
          {plantDravyas.map((plant) => <option key={plant.slug} value={plant.slug}>{plant.name} · {plant.taxon}</option>)}
        </select>
        <Link to={`/plants/${item.slug}`} className="text-sm font-semibold text-dark-teal underline">Open profile</Link>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section className="space-y-3 rounded-2xl border border-gold/45 bg-[#0b393a] p-4 text-cream sm:p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold"><MapPin className="h-5 w-5 text-saffron" />{item.name} across India</h2>
          <div className="relative mx-auto aspect-[8/7] max-w-[640px] overflow-hidden rounded-xl border border-cream/20 bg-[#092c37]">
            <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="absolute inset-0 h-full w-full">
              {boundaries?.map((b: any, idx: number) => <path key={b.key ?? `${b.id}-${idx}`} d={b.path} fillRule="evenodd" fill="#3f726b" stroke="#e5c18d" strokeWidth={1.1} />)}
            </svg>
            {boundaries ? markers.map((pin) => {
              const [x, y] = project(pin.point);
              const active = selected === pin.id;
              return (
                <button key={pin.id} type="button" title={pin.label} aria-label={pin.label} aria-pressed={active}
                  onClick={() => setSelected(pin.id)} style={{ left: `${x / width * 100}%`, top: `${y / height * 100}%` }}
                  className={`absolute grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-cream ${active ? 'z-10' : 'hover:z-10'}`}>
                  <span className={`h-2.5 w-2.5 border border-[#092c37] ${pin.photo ? 'rounded-full bg-cream' : 'rotate-45 rounded-xs bg-saffron'} ${active ? 'ring-4 ring-saffron/60' : ''}`} />
                </button>
              );
            }) : <p role="status" className="absolute inset-0 grid place-items-center p-4 text-center text-sm">{mapError ? 'The boundary map is temporarily unavailable.' : 'Loading boundaries…'}</p>}
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <span>● Photographed observation</span>
            <span className="text-saffron">◆ Representative region</span>
          </div>
          <p className="text-xs text-cream/85">Pins represent a sample of records or region centres. Cultivated and wild observations can both be present. <a href={boundarySource} className="underline" target="_blank" rel="noreferrer">Boundary source</a></p>
          {isLoading && <p role="status" className="text-xs">Loading India observation records…</p>}
          {isError && <p role="status" className="text-xs">The live observation feed is temporarily unavailable.</p>}
          {!isLoading && !isError && !markers.length && <p className="text-xs">No public photographic coordinates were returned for this plant.</p>}
        </section>

        <div className="space-y-4">
          <section className="space-y-3 rounded-2xl border border-gold/45 bg-cream-light p-5">
            <div className="flex flex-wrap gap-2"><Badge variant="teal">{item.family}</Badge>{item.hindi && <Badge variant="gold">Hindi · {item.hindi}</Badge>}{item.kannada && <Badge variant="saffron">Kannada · {item.kannada}</Badge>}</div>
            <h2 className="text-xl font-semibold text-dark-teal">{item.name}</h2>
            <p className="text-sm italic text-warm-brown">{item.taxon}</p>
            <dl className="space-y-3 text-sm">
              <div><dt className="font-semibold text-dark-teal">Natural habitat</dt><dd className="mt-1 text-warm-brown">{item.habitat}</dd></div>
              <div><dt className="font-semibold text-dark-teal">Distribution in India</dt><dd className="mt-1 text-warm-brown">{item.distribution}</dd></div>
              {item.cultivation && <div><dt className="font-semibold text-dark-teal">Cultivation</dt><dd className="mt-1 text-warm-brown">{item.cultivation}</dd></div>}
              <div><dt className="font-semibold text-dark-teal">Historical description</dt><dd className="mt-1 text-warm-brown">{item.uses}</dd></div>
            </dl>
            {item.classical?.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="block text-sm text-dark-teal underline">{source.label}</a>)}
            {item.botanicalSource && <a href={item.botanicalSource} target="_blank" rel="noreferrer" className="block text-sm text-dark-teal underline">Distribution and taxonomy at Kew</a>}
          </section>
          {marker && <section aria-live="polite" className="space-y-3 rounded-2xl border border-gold/45 bg-cream-light p-4">
            <h3 className="font-semibold text-dark-teal">{marker.label}</h3>
            {marker.photo ? <DravyaPhotoCard key={marker.id} photo={marker.photo} /> : <p className="text-sm text-warm-brown">Representative region from this profile’s distribution records.</p>}
          </section>}
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-dark-teal">{photos.length ? 'Observed in India' : 'Reference photographs'}</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {(photos.length ? photos : item.photos ?? []).slice(0, 12).map((photo) => <DravyaPhotoCard key={photo.id} photo={photo} />)}
        </div>
      </section>
    </div>
  );
}
