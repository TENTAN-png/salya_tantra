import { useState } from 'react';
import { MapPin, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAcharyas } from '../api/hooks';
import { getAcharyaImage } from '../data/acharyaImages';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { FilterBar } from '../components/ui/FilterBar';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SectionHeader } from '../components/ui/SectionHeader';

const REGIONS = [
  { label: 'Northern India / Kashi', value: 'Northern' },
  { label: 'Northwestern / Kashmir', value: 'Northwestern' },
  { label: 'Western / Sindh', value: 'Western' },
  { label: 'Eastern / Bengal', value: 'Gauda' },
  { label: 'Deccan / Vidarbha', value: 'Deccan' },
];

export default function AcharyasPage() {
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('');

  const { data, isLoading } = useAcharyas({
    search: search || undefined,
    category: region || undefined,
  });

  const items = (data?.items ?? []).map((acharya) => ({
    ...acharya,
    archiveImage: getAcharyaImage(acharya.name),
  }));

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Lineage & Scholars"
        sanskritTitle="आचार्य परम्परा एवं उत्पत्ति स्थान"
        title="Acharyas & Places of Origin"
        subtitle="Explore the great sages of Shalya Tantra, their Guru-Shishya lineages, historical periods, and geographical centers of origin."
        action={
          <Link
            to="/heritage"
            className="inline-flex items-center gap-2 rounded-xl border border-gold/50 bg-cream-light px-4 py-2 text-sm font-medium text-dark-teal hover:border-saffron hover:bg-saffron-50 transition-colors"
          >
            <MapPin className="h-4 w-4 text-saffron-700" />
            <span>View Heritage Atlas</span>
          </Link>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search Acharya, birthplace, region, or technique..."
        categories={REGIONS}
        selectedCategory={region}
        onCategoryChange={setRegion}
        totalCount={data?.total}
        onClearAll={() => {
          setSearch('');
          setRegion('');
        }}
      />

      {isLoading ? (
        <LoadingSpinner label="Loading Acharyas & lineages..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Users className="h-7 w-7" />}
          title="No Acharyas found"
          description="Adjust your search or region filter to explore the surgical sages."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((ach) => (
            <Link
              key={ach.id}
              to={`/acharyas/${ach.slug}`}
              className="group overflow-hidden flex flex-col justify-between rounded-2xl border border-gold/45 bg-cream-light shadow-xs transition-all hover:border-saffron hover:shadow-md"
            >
              {ach.archiveImage && (
                <div className="relative h-40 w-full overflow-hidden border-b border-gold/25 bg-cream-dark">
                  <img
                    src={ach.archiveImage.url}
                    alt={ach.archiveImage.title}
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                  {ach.archiveImage.category === 'Artist’s impression' && (
                    <span className="absolute bottom-2 right-2 rounded-md bg-cream-light px-2 py-1 text-xs text-dark-teal">
                      Artist’s impression
                    </span>
                  )}
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="saffron" size="sm">{ach.period}</Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-dark-teal">
                    <MapPin className="h-3.5 w-3.5 text-saffron-700" />
                    {ach.birthplace || ach.region}
                  </span>
                </div>

                <div>
                  {ach.sanskrit_name && (
                    <p className="sanskrit text-sm font-medium text-saffron-700">{ach.sanskrit_name}</p>
                  )}
                  <h3 className="text-lg font-bold text-dark-teal group-hover:text-dark-teal-light">
                    {ach.name}
                  </h3>
                </div>

                <p className="text-xs text-warm-brown line-clamp-3 leading-relaxed">
                  {ach.biography}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-gold/25 flex items-center justify-between text-xs text-warm-brown-light">
                <span className="truncate">{ach.region}</span>
                <span className="font-semibold text-dark-teal group-hover:text-saffron-700">
                  Read Biography →
                </span>
              </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
