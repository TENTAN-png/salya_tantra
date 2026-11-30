import { useState } from 'react';
import { GitCompare, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useInstruments } from '../api/hooks';
import { EmptyState } from '../components/ui/EmptyState';
import { FilterBar } from '../components/ui/FilterBar';
import { KnowledgeCard } from '../components/ui/KnowledgeCard';
import { findInstrumentPlateByName, instrumentPlates } from '../data/instrumentPlates';
import { SectionHeader } from '../components/ui/SectionHeader';

const INSTRUMENT_TYPES = [
  { label: 'Yantra (Blunt)', value: 'Yantra' },
  { label: 'Shastra (Sharp)', value: 'Shastra' },
  { label: 'Anushastra', value: 'Anushastra' },
  { label: 'Reference instruments', value: 'Reference' },
];

export default function InstrumentsPage() {
  const [search, setSearch] = useState('');
  const [instrumentType, setInstrumentType] = useState('');

  const { data } = useInstruments();
  const existing = data?.items ?? [];
  const existingByName = new Map(existing.map((item) => [item.name.toLowerCase(), item]));
  const query = search.trim().toLowerCase();

  const plates = instrumentPlates.filter((plate) =>
    (!instrumentType || plate.kind === instrumentType) &&
    [plate.name, plate.description, plate.source, ...plate.aliases].some((value) => value.toLowerCase().includes(query)),
  );
  const additional = existing.filter((item) =>
    !findInstrumentPlateByName(item.name) &&
    (!instrumentType || item.instrument_type === instrumentType) &&
    [item.name, item.sanskrit_name, item.short_description, item.subcategory].some((value) => value?.toLowerCase().includes(query)),
  );
  const total = plates.length + additional.length;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Surgical Instrument Explorer"
        sanskritTitle="यन्त्र-शस्त्र संग्रहालय"
        title="Yantras & Shastras"
        subtitle="Explore the numbered Yantra and Shastra plates, Agnikarma rods, and individually pictured reference instruments."
        action={
          <Link
            to="/instruments/compare"
            className="inline-flex items-center gap-2 rounded-xl border border-gold/50 bg-cream-light px-4 py-2 text-sm font-medium text-dark-teal hover:border-saffron hover:bg-saffron-50 transition-colors"
          >
            <GitCompare className="h-4 w-4 text-saffron-700" />
            <span>Compare Instruments</span>
          </Link>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        categories={INSTRUMENT_TYPES}
        selectedCategory={instrumentType}
        onCategoryChange={setInstrumentType}
        totalCount={total}
        onClearAll={() => {
          setSearch('');
          setInstrumentType('');
        }}
      />

      {total === 0 && (
        <EmptyState
          icon={<Wrench className="h-7 w-7" />}
          title="No matching instruments"
          description="Try a different name, spelling, or instrument type."
        />
      )}

      {INSTRUMENT_TYPES.map(({ label, value }) => {
        const sectionPlates = plates.filter((plate) => plate.kind === value);
        const sectionAdditional = additional.filter((instrument) => instrument.instrument_type === value);
        if (sectionPlates.length + sectionAdditional.length === 0) return null;

        return (
          <section key={value} className="space-y-3">
            <h2 className="text-xl font-semibold text-dark-teal">{label}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sectionPlates.map((plate) => {
                const record = existingByName.get(plate.name.toLowerCase());
                return (
                  <KnowledgeCard
                    key={plate.slug}
                    title={plate.name}
                    sanskritTitle={record?.sanskrit_name}
                    description={plate.description}
                    to={record ? `/instruments/${record.slug}` : `/instruments/plate/${plate.slug}`}
                    imageUrl={plate.image}
                    imageFit="contain"
                    reference={`${plate.source} · ${plate.figure}`}
                  />
                );
              })}
              {sectionAdditional.map((instrument) => (
                <KnowledgeCard
                  key={instrument.id}
                  title={instrument.name}
                  sanskritTitle={instrument.sanskrit_name}
                  description={instrument.short_description}
                  to={`/instruments/${instrument.slug}`}
                  imageUrl={instrument.image_url}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
