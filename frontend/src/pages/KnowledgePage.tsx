import { useState } from 'react';
import { Compass, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useKnowledgeTopics } from '../api/hooks';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { FilterBar } from '../components/ui/FilterBar';
import { KnowledgeCard } from '../components/ui/KnowledgeCard';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SectionHeader } from '../components/ui/SectionHeader';
import type { KnowledgeTopic } from '../types';

const CATEGORIES = [
  { label: 'History & Origins', value: 'history' },
  { label: 'Sushruta Samhita', value: 'samhita' },
  { label: 'Trividha Karma', value: 'trividha' },
  { label: 'Ashtavidha Karma', value: 'ashtavidha' },
  { label: 'Marma Sharira', value: 'marma' },
  { label: 'Para-Surgical', value: 'para-surgical' },
];

export default function KnowledgePage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<KnowledgeTopic | null>(null);

  const { data, isLoading } = useKnowledgeTopics({
    search: search || undefined,
    category: category || undefined,
  });

  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Knowledge Explorer"
        sanskritTitle="शल्य तन्त्र परिचय"
        title="Shalya Tantra Foundations"
        subtitle="Classical history, Sushruta Samhita structure, Trividha Karma, and surgical philosophy."
        action={
          <Link
            to="/relations"
            className="inline-flex items-center gap-2 rounded-xl border border-gold/50 bg-cream-light px-4 py-2 text-sm font-medium text-dark-teal hover:border-saffron transition-colors"
          >
            <span>Explore DBMS Relations</span>
          </Link>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        categories={CATEGORIES}
        selectedCategory={category}
        onCategoryChange={setCategory}
        totalCount={data?.total}
        onClearAll={() => {
          setSearch('');
          setCategory('');
        }}
      />

      {selectedTopic && (
        <div className="rounded-2xl border-2 border-saffron/60 bg-cream-light p-6 space-y-4 shadow-md">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Badge variant="teal" size="sm">{selectedTopic.category}</Badge>
              {selectedTopic.sanskrit_title && (
                <p className="sanskrit mt-1 text-sm text-saffron-700">{selectedTopic.sanskrit_title}</p>
              )}
              <h3 className="text-xl font-bold text-dark-teal">{selectedTopic.title}</h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTopic(null)}
              className="rounded-lg p-1.5 text-warm-brown hover:bg-cream-dark"
              aria-label="Close topic details"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <p className="text-sm leading-relaxed text-warm-brown-dark whitespace-pre-line">
            {selectedTopic.content}
          </p>
          <div className="flex flex-wrap gap-2 pt-2 border-t border-gold/30">
            <Link to="/procedures" className="rounded-xl bg-dark-teal px-3 py-1.5 text-xs font-medium text-cream hover:bg-dark-teal-light">
              View Procedures →
            </Link>
            <Link to="/instruments" className="rounded-xl border border-gold/50 bg-cream px-3 py-1.5 text-xs font-medium text-dark-teal hover:border-saffron">
              Explore Instruments →
            </Link>
            <Link to="/samhita" className="rounded-xl border border-gold/50 bg-cream px-3 py-1.5 text-xs font-medium text-dark-teal hover:border-saffron">
              Read Samhita Shlokas →
            </Link>
            <Link to="/acharyas" className="rounded-xl border border-gold/50 bg-cream px-3 py-1.5 text-xs font-medium text-dark-teal hover:border-saffron">
              Acharyas &amp; Origins →
            </Link>
          </div>
        </div>
      )}

      {isLoading ? (
        <LoadingSpinner label="Loading Shalya Tantra topics..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Compass className="h-7 w-7" />}
          title="No knowledge topics loaded"
          description="Connect the SUSHRUTA backend API or adjust your filters to browse Shalya Tantra topics."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((topic) => (
            <KnowledgeCard
              key={topic.id}
              title={topic.title}
              sanskritTitle={topic.sanskrit_title}
              description={topic.summary}
              imageUrl={(topic as any).image_url}
              onClick={() => setSelectedTopic(topic)}
              badges={[{ label: topic.category, variant: 'teal' }]}
              reference={topic.classical_reference}
            />
          ))}
        </div>
      )}
    </div>
  );
}
