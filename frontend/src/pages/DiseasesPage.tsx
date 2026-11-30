import { additionalDiseases, diseaseStudies, images } from '../data/clinicalEncyclopedia';
import { useState } from 'react';
import { Activity } from 'lucide-react';
import { useDiseases } from '../api/hooks';
import { EmptyState } from '../components/ui/EmptyState';
import { FilterBar } from '../components/ui/FilterBar';
import { KnowledgeCard } from '../components/ui/KnowledgeCard';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SectionHeader } from '../components/ui/SectionHeader';

export default function DiseasesPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const { data, isLoading } = useDiseases({
    search: search || undefined,
    category: category || undefined,
  });

  const local = additionalDiseases.filter((item) => [item.name_english, item.modern_correlation, item.classical_description].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  const items = [...(data?.items ?? []), ...local];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Vyadhi Library"
        sanskritTitle="शल्य तन्त्र व्याधि कोष"
        title="Disease & Clinical Condition Encyclopedia"
        subtitle="Classical Shalya Tantra disorders including Vrana, Arsha, Bhagandara, Ashmari, Granthi, and Marma Abhighata."
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        totalCount={(data?.total ?? 0) + local.length}
        onClearAll={() => {
          setSearch('');
          setCategory('');
        }}
      />

      {isLoading ? (
        <LoadingSpinner label="Loading disease records..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Activity className="h-7 w-7" />}
          title="No disease profiles loaded"
          description="Connect the SUSHRUTA backend or adjust your search query to browse the Vyadhi encyclopedia."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((disease) => (
            <KnowledgeCard
              key={disease.id}
              title={disease.name_english}
              sanskritTitle={disease.name_sanskrit}
              description={disease.classical_description}
              to={`/diseases/${disease.slug}`}
              imageUrl={images[diseaseStudies[disease.id]?.[8]?.[0]]?.url}
              imageFit="contain"
              icon={<Activity className="h-4 w-4" />}
              badges={[{ label: disease.category, variant: 'brown' }]}
              reference={disease.classical_reference}
            />
          ))}
        </div>
      )}
    </div>
  );
}
