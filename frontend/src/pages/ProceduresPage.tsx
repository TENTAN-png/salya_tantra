import { additionalProcedures, images, procedureStudies } from '../data/clinicalEncyclopedia';
import { getProcedureArchive, getProcedureImage } from '../data/procedureImages';
import { useState } from 'react';
import { Stethoscope } from 'lucide-react';
import { useProcedures } from '../api/hooks';
import { EmptyState } from '../components/ui/EmptyState';
import { FilterBar } from '../components/ui/FilterBar';
import { KnowledgeCard } from '../components/ui/KnowledgeCard';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SectionHeader } from '../components/ui/SectionHeader';

const PROCEDURE_CATEGORIES = [
  { label: 'Ashtavidha Shastra Karma', value: 'Ashtavidha Shastra Karma' },
  { label: 'Trividha Karma', value: 'Trividha Karma' },
  { label: 'Anushastra Karma', value: 'Anushastra Karma' },
  { label: 'Surgical & Therapeutic Concepts', value: 'Surgical & Therapeutic Concepts' },
  { label: 'Reconstructive', value: 'Reconstructive' },
];

export default function ProceduresPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const { data, isLoading } = useProcedures({
    search: search || undefined,
    category: category || undefined,
  });

  const local = additionalProcedures.filter((item) => (!category || item.category === category) &&
    [item.name, item.sanskrit_name, item.summary].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  const items = [...(data?.items ?? []), ...local];
  const labels = [...new Set(items.map((procedure) => procedure.category))];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Surgical Principles"
        sanskritTitle="अष्टविध शस्त्रकर्म एवं त्रिविध कर्म"
        title="Surgical Procedure Encyclopedia"
        subtitle="Explore the eight classical Shastra Karmas and Trividha Karma (Purva, Pradhana, Paschat Karma)."
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        categories={PROCEDURE_CATEGORIES}
        selectedCategory={category}
        onCategoryChange={setCategory}
        totalCount={(data?.total ?? 0) + local.length}
        onClearAll={() => {
          setSearch('');
          setCategory('');
        }}
      />

      {isLoading ? (
        <LoadingSpinner label="Loading procedures..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Stethoscope className="h-7 w-7" />}
          title="No surgical procedures found"
          description="Connect the backend API or adjust your category filter to view Ashtavidha Shastra Karma modules."
        />
      ) : (
        <div className="space-y-8">
          {labels.map((label) => (
            <section key={label} className="space-y-3">
              <h2 className="text-xl font-semibold text-dark-teal">{label}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.filter((proc) => proc.category === label).map((proc) => (
                  <KnowledgeCard
                    key={proc.id}
                    title={proc.name}
                    sanskritTitle={proc.sanskrit_name}
                    description={proc.summary}
                    to={`/procedures/${proc.slug}`}
                    imageUrl={getProcedureImage(proc)?.url ?? getProcedureArchive(procedureStudies[proc.id]?.[6] ?? "")?.url ?? proc.image_url ?? images[procedureStudies[proc.id]?.[5]]?.url}
                    imageFit="contain"
                    icon={<Stethoscope className="h-4 w-4" />}
                    reference={proc.classical_reference}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
