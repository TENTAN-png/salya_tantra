import { useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { GitCompare } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { get } from '../api/client';
import { useInstruments } from '../api/hooks';
import { Badge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SectionHeader } from '../components/ui/SectionHeader';
import { getInstrumentPlate, instrumentPlates } from '../data/instrumentPlates';
import type { SurgicalInstrument } from '../types';

export default function InstrumentComparePage() {
  const [params] = useSearchParams();
  const { data, isLoading } = useInstruments();
  const instruments = data?.items ?? [];
  const [selectedIds, setSelectedIds] = useState(() => {
    const requested = params.get('ids')?.split(',').filter(Boolean) ?? [];
    return [...new Set([...requested, '1', '5'])].slice(0, Math.min(4, Math.max(2, requested.length)));
  });
  const [search, setSearch] = useState('');

  const existingByName = new Map(instruments.map((item) => [item.name.toLowerCase(), item]));
  const plateOptions = instrumentPlates.filter((plate) => !existingByName.has(plate.name.toLowerCase()))
    .map((plate) => ({ id: `plate:${plate.slug}`, name: plate.name }));
  const options = [...instruments, ...plateOptions].filter((item) =>
    selectedIds.includes(item.id) || item.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const recordIds = selectedIds.filter((id) => !id.startsWith('plate:'));
  const queries = useQueries({
    queries: recordIds.map((id) => ({
      queryKey: ['instrument-compare-record', id],
      queryFn: () => get<SurgicalInstrument>(`/instruments/${encodeURIComponent(id)}`),
    })),
  });
  const selected = selectedIds.flatMap((id) => {
    const plate = id.startsWith('plate:') ? getInstrumentPlate(id.slice(6)) : undefined;
    if (plate) {
      return [{
        id, name: plate.name, href: `/instruments/plate/${plate.slug}`, sanskrit: '',
        kind: plate.kind, material: '', dimensions: '', equivalent: '', uses: '',
        reference: `${plate.source} · Figure ${plate.figure}`, description: plate.description,
      }];
    }
    const record = queries[recordIds.indexOf(id)]?.data;
    return record ? [{
      id, name: record.name, href: `/instruments/${record.slug}`, sanskrit: record.sanskrit_name,
      kind: record.instrument_type, material: record.material, dimensions: record.dimensions_classical,
      equivalent: record.modern_equivalent, uses: record.primary_uses?.join(', '),
      reference: record.historical_reference, description: record.short_description,
    }] : [];
  });

  const rows = [
    ['Description', 'description'], ['Material', 'material'], ['Dimensions', 'dimensions'],
    ['Modern Equivalent', 'equivalent'], ['Primary Uses', 'uses'], ['Reference', 'reference'],
  ] as const;

  function toggleId(id: string) {
    setSelectedIds((previous) => previous.includes(id)
      ? previous.filter((item) => item !== id)
      : [...previous.slice(-3), id]);
  }

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Comparative Tool" title="Compare Surgical Instruments" subtitle="Select 2 to 4 instruments to compare the available details side by side." />

      <div className="space-y-3 rounded-2xl border border-gold/45 bg-cream-light p-4">
        <label className="block text-xs font-semibold uppercase tracking-wider text-dark-teal" htmlFor="compare-instrument-search">
          Find instruments ({selectedIds.length}/4 selected)
        </label>
        <input id="compare-instrument-search" value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder="Search instrument names" className="w-full rounded-xl border border-gold/45 bg-cream px-3 py-2 text-sm" />
        {isLoading && <LoadingSpinner label="Loading existing instrument profiles…" />}
        <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto">
          {options.map((instrument) => {
            const active = selectedIds.includes(instrument.id);
            return (
              <button key={instrument.id} type="button" aria-pressed={active} onClick={() => toggleId(instrument.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${active ? 'border-dark-teal bg-dark-teal text-cream' : 'border-gold/40 bg-cream text-warm-brown-dark hover:border-saffron'}`}>
                {instrument.name}
              </button>
            );
          })}
        </div>
      </div>

      {queries.some((query) => query.isLoading) ? (
        <LoadingSpinner label="Comparing selected instruments…" />
      ) : selected.length >= 2 ? (
        <div className="overflow-x-auto rounded-2xl border border-gold/45 bg-cream-light shadow-xs">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gold/35 bg-dark-teal text-cream">
                <th scope="col" className="w-44 p-4 font-semibold">Attribute</th>
                {selected.map((item) => (
                  <th key={item.id} scope="col" className="min-w-[200px] p-4 font-semibold">
                    <Link to={item.href} className="hover:text-saffron">
                      {item.name}
                      {item.sanskrit && <span className="sanskrit block text-xs font-normal text-gold-light">{item.sanskrit}</span>}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/25">
              <tr>
                <th scope="row" className="p-4 font-semibold text-dark-teal">Type</th>
                {selected.map((item) => <td key={item.id} className="p-4"><Badge variant="gold" size="sm">{item.kind}</Badge></td>)}
              </tr>
              {rows.map(([label, key]) => (
                <tr key={key}>
                  <th scope="row" className="p-4 font-semibold text-dark-teal">{label}</th>
                  {selected.map((item) => <td key={item.id} className="p-4 text-warm-brown-dark">{item[key] || '—'}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex items-center gap-2 p-4 text-sm text-warm-brown">
          <GitCompare className="h-4 w-4" />
          <span>Select at least 2 available instruments to compare.</span>
        </div>
      )}
    </div>
  );
}
