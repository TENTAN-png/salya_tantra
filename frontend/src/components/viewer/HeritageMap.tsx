import { useQuery } from '@tanstack/react-query';
import { Compass } from 'lucide-react';

import { boundarySource, width, height, project, loadBoundaries } from '../../data/southAsiaMap';

type Point = [number, number];

// Regional origins are represented by a named reference point.
const centers: Record<string, { point: Point; label: string }> = {
  'Acharya Sushruta': { point: [82.97, 25.32], label: 'Varanasi' },
  'Divodasa Dhanvantari': { point: [82.97, 25.32], label: 'Varanasi' },
  'Acharya Charaka': { point: [74.80, 34.08], label: 'Kashmir region' },
  'Acharya Vagbhata': { point: [68.37, 25.40], label: 'Sindh region' },
  'Acharya Dalhana': { point: [77.67, 27.49], label: 'Mathura region' },
  'Acharya Gayadasa': { point: [88.14, 24.87], label: 'Gauda region' },
  'Acharya Nagarjuna': { point: [78.60, 20.74], label: 'Vidarbha region' },
  'Acharya Kashyapa': { point: [78.15, 29.92], label: 'Kanakhal' },
  'Acharya Bhoja': { point: [75.78, 23.18], label: 'Malwa region' },
  'Acharya Sharangadhara': { point: [75.19, 26.91], label: 'Shakambhari region' },
};

interface HeritageMapProps {
  acharyas: { id: string; name: string }[];
  selectedId?: string;
  onSelect: (id: string) => void;
}

export function HeritageMap({ acharyas, selectedId, onSelect }: HeritageMapProps) {
  const { data: boundaries, isError } = useQuery({
    queryKey: ['south-asia-country-boundaries'],
    queryFn: loadBoundaries,
    staleTime: Infinity,
    retry: 1,
  });

  const locations = new Map<string, { point: Point; sages: HeritageMapProps['acharyas'] }>();
  for (const acharya of acharyas) {
    const center = centers[acharya.name];
    if (!center) continue;
    const location = locations.get(center.label);
    if (location) location.sages.push(acharya);
    else locations.set(center.label, { point: center.point, sages: [acharya] });
  }

  return (
    <section className="lg:col-span-7 self-start rounded-2xl border border-gold/45 bg-[#0b393a] p-4 text-cream shadow-md sm:p-6">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Compass aria-hidden="true" className="h-5 w-5 text-saffron" />
          Ancient Centers of Shalya Tantra
        </h2>
        <span className="rounded-full border border-cream/25 px-3 py-1 text-xs">{locations.size} mapped origins</span>
      </header>
      <div className="relative mx-auto aspect-[8/7] max-w-[640px] overflow-hidden rounded-xl border border-cream/20 bg-[#092c37]">
        <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="absolute inset-0 h-full w-full">
          {boundaries?.map((b: any, idx: number) => (
            <path key={b.key ?? `${b.id}-${idx}`} d={b.path} fillRule="evenodd" fill="#3f726b" stroke="#e5c18d" strokeWidth={1.1} strokeLinejoin="round" />
          ))}
        </svg>
        {boundaries ? [...locations].map(([label, { point, sages }]) => {
          const [x, y] = project(point);
          const activeIndex = sages.findIndex(({ id }) => id === selectedId);
          const next = sages[(activeIndex + 1) % sages.length];
          const current = activeIndex >= 0;
          return (
            <button
              key={label}
              type="button"
              onClick={() => onSelect(next.id)}
              aria-label={`${label} · ${next.name}`}
              aria-pressed={current}
              title={`${label} · ${sages.map(({ name }) => name).join(', ')}`}
              style={{ left: `${x / width * 100}%`, top: `${y / height * 100}%` }}
              className={`group absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-cream ${current ? 'z-10' : 'hover:z-20 focus-visible:z-20'}`}
            >
              <span className={`grid h-4 w-4 place-items-center rounded-full border border-[#092c37] text-[9px] font-bold leading-none text-[#092c37] shadow-sm ${current ? 'bg-saffron ring-4 ring-saffron/30' : 'bg-cream group-hover:bg-saffron'}`}>
                {sages.length > 1 ? sages.length : null}
              </span>
              <span className={`pointer-events-none absolute left-full whitespace-nowrap rounded bg-[#092c37] px-2 py-1 text-xs text-cream shadow ${current ? 'visible' : 'invisible group-hover:visible group-focus-visible:visible'}`}>{label}</span>
            </button>
          );
        }) : (
          <p role="status" className="absolute inset-0 grid place-items-center px-6 text-center text-sm">
            {isError ? 'The boundary map could not load. Select a sage from the list.' : 'Loading geographic boundaries…'}
          </p>
        )}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-cream/85">
        Modern country boundaries. Origin pins are approximate.
        {' '}<a href={boundarySource} target="_blank" rel="noreferrer" className="underline underline-offset-2">Natural Earth</a>
      </p>
    </section>
  );
}
