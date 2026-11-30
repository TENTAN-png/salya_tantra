import { useState } from 'react';
import { MapPin } from 'lucide-react';
import type { BodySite } from '../../data/formulationCatalog';

const sites: Record<BodySite, { label: string; x: number; y: number; view: 'Front' | 'Back' }> = {
  nose: { label: 'Nasal region', x: 100, y: 49, view: 'Front' },
  skin: { label: 'External skin surface', x: 146, y: 164, view: 'Front' },
  perianal: { label: 'Perianal region', x: 100, y: 208, view: 'Back' },
};

export function FormulationBodyMap({ site, note }: { site: BodySite; note: string }) {
  const marker = sites[site];
  const [view, setView] = useState(marker.view);
  const [highlight, setHighlight] = useState(true);
  const visible = highlight && view === marker.view;

  return (
    <section className="overflow-hidden rounded-2xl border border-gold/45 bg-[#0b393a] text-cream">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream/15 p-4">
        <h2 className="flex items-center gap-2 text-base font-semibold"><MapPin className="h-4 w-4 text-saffron" /> Body map</h2>
        <div role="group" aria-label="Body view" className="flex gap-1 rounded-lg border border-cream/20 p-1">
          {(['Front', 'Back'] as const).map((side) => (
            <button key={side} type="button" aria-pressed={view === side} onClick={() => setView(side)}
              className={`rounded-md px-2 py-1 text-xs font-semibold ${view === side ? 'bg-cream text-dark-teal' : 'hover:bg-cream/10'}`}>{side}</button>
          ))}
        </div>
      </div>
      <div className="relative mx-auto max-w-[285px] px-6 pt-3">
        <svg viewBox="0 0 200 340" role="img" aria-label={`${view} body diagram${visible ? `, highlighted ${marker.label}` : ''}`} className="mx-auto h-[270px] w-full">
          <g fill="#b3c5b6" stroke="#e9dac1" strokeWidth="1.4" strokeLinejoin="round">
            <path d="M85 35Q86 19 100 18Q114 19 115 35L115 51Q112 64 107 67L108 76Q121 79 135 85Q143 89 145 101L154 152L164 180Q166 187 162 191Q158 194 154 189L145 175L138 154L128 122Q125 136 126 149Q132 173 127 194L121 222L118 259L117 300L123 309Q126 315 117 317L106 318Q102 317 103 310L104 263L100 221L96 263L97 310Q98 317 94 318L83 317Q74 315 77 309L83 300L82 259L79 222L73 194Q68 173 74 149Q75 136 72 122L62 154L55 175L46 189Q42 194 38 191Q34 187 36 180L46 152L55 101Q57 89 65 85Q79 79 92 76L93 67Q86 63 85 51Z" />
            <g fill="none" stroke="#486c65" strokeWidth="1.2">
              {view === 'Front' ? <>
                <path d="M91 41h5m8 0h5m-8 2-2 8 3 1m-6 6h8M76 102q12 11 24 6 12 5 24-6M100 116v19m-22 26q22 11 44 0m-37 25 15 17 15-17" />
                <circle cx="100" cy="148" r="1.2" />
              </> : <path d="M100 83v89m-25-67q10 1 17 13m33-13q-10 1-17 13m-32 60q9 9 24 7 15 2 24-7m-24 9v22" />}
              <path d="M84 247q6 3 11 0m10 0q5 3 11 0" />
            </g>
          </g>
          {visible && <g>
            <circle cx={marker.x} cy={marker.y} r="15" fill="#ff9933" fillOpacity=".31" />
            <circle cx={marker.x} cy={marker.y} r="8" fill="#ff9933" stroke="#fff5db" strokeWidth="1.8" />
            <circle cx={marker.x} cy={marker.y} r="2.3" fill="#102e30" />
          </g>}
        </svg>
      </div>
      <div className="space-y-2 border-t border-cream/15 bg-[#092e2f] p-4">
        <button type="button" aria-pressed={visible} onClick={() => {
          setHighlight(view === marker.view ? !highlight : true);
          setView(marker.view);
        }} className="inline-flex items-center gap-2 rounded-lg border border-cream/25 px-3 py-1.5 text-sm font-semibold hover:border-saffron">
          <span className="h-2 w-2 rounded-full bg-saffron" />{marker.label}
        </button>
        <p className="text-xs leading-relaxed text-cream/90">{note}</p>
      </div>
    </section>
  );
}
