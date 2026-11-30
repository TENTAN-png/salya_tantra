import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, ExternalLink, Eye, Layers, Library, ScrollText, X } from 'lucide-react';
import { get } from '../api/client';
import { useShlokas } from '../api/hooks';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { FilterBar } from '../components/ui/FilterBar';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ShlokaViewer } from '../components/viewer/ShlokaViewer';

const STHANA_OPTIONS = [
  { label: 'Sutrasthana', value: 'Sutrasthana' },
  { label: 'Nidanasthana', value: 'Nidanasthana' },
  { label: 'Sharirasthana', value: 'Sharirasthana' },
  { label: 'Chikitsasthana', value: 'Chikitsasthana' },
  { label: 'Kalpasthana', value: 'Kalpasthana' },
  { label: 'Uttaratantra', value: 'Uttaratantra' },
];

type LibraryTab = 'shlokas' | 'sthanas' | 'granthas' | 'manuscripts';

export default function SamhitaPage() {
  const [activeTab, setActiveTab] = useState<LibraryTab>('shlokas');
  const [search, setSearch] = useState('');
  const [sthana, setSthana] = useState('');
  const [selectedAdhyaya, setSelectedAdhyaya] = useState<number | undefined>(undefined);
  const [zoomedManuscript, setZoomedManuscript] = useState<any | null>(null);

  const { data: shlokasData, isLoading: loadingShlokas } = useShlokas({
    search: search || undefined,
    sthana: sthana || undefined,
    ...(selectedAdhyaya ? { chapter_number: selectedAdhyaya } : {}),
  });

  const { data: granthas = [], isLoading: loadingGranthas } = useQuery({
    queryKey: ['samhita', 'granthas'],
    queryFn: () => get<any[]>('/samhita/granthas'),
  });

  const { data: manuscripts = [], isLoading: loadingManuscripts } = useQuery({
    queryKey: ['samhita', 'manuscripts'],
    queryFn: () => get<any[]>('/samhita/manuscripts'),
  });

  const shlokas = shlokasData?.items ?? [];
  const sushrutaText = granthas.find((g) => g.name === 'Sushruta Samhita');

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Section 2.1 · Grantha & Manuscript Library"
        sanskritTitle="सुश्रुत संहिता एवं पाण्डुलिपि कोष"
        title="Grantha, Sthana & Manuscript Library"
        subtitle="Browse classical Samhitas, commentaries (Dalhana & Gayadasa), 6-Sthana Adhyaya structure, Padaccheda/Anvaya verses, and digitized Wellcome/Bower/LACMA manuscripts."
      />

      {/* Section 2.1 Navigation Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gold/35 pb-3">
        {[
          { id: 'shlokas' as const, label: 'Sutras & Shlokas', icon: ScrollText },
          { id: 'sthanas' as const, label: '6 Sthanas & Adhyayas', icon: Layers },
          { id: 'granthas' as const, label: 'Granthas & Commentaries', icon: Library },
          { id: 'manuscripts' as const, label: `Manuscript Explorer (${manuscripts.length})`, icon: BookOpen },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium border transition-colors ${
                isActive
                  ? 'bg-dark-teal text-cream border-dark-teal shadow-xs'
                  : 'bg-cream-light text-warm-brown-dark border-gold/40 hover:border-saffron'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Shloka & Verse Explorer */}
      {activeTab === 'shlokas' && (
        <div className="space-y-6">
          <FilterBar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search Sanskrit verse, transliteration, Padaccheda, or clinical concept..."
            categories={STHANA_OPTIONS}
            selectedCategory={sthana}
            onCategoryChange={(val) => {
              setSthana(val);
              setSelectedAdhyaya(undefined);
            }}
            totalCount={shlokasData?.total}
            onClearAll={() => {
              setSearch('');
              setSthana('');
              setSelectedAdhyaya(undefined);
            }}
          />

          {loadingShlokas ? (
            <LoadingSpinner label="Retrieving classical shlokas..." />
          ) : shlokas.length === 0 ? (
            <EmptyState
              icon={<ScrollText className="h-7 w-7" />}
              title="No matching shlokas"
              description="Try clearing your Sthana filter or search keyword."
            />
          ) : (
            <div className="space-y-6">
              {shlokas.map((shloka) => (
                <ShlokaViewer key={shloka.id} shloka={shloka} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 6-Sthana & Adhyaya Structure */}
      {activeTab === 'sthanas' && (
        <div className="space-y-6">
          {loadingGranthas ? (
            <LoadingSpinner label="Loading Sushruta Samhita 6-Sthana structure..." />
          ) : !sushrutaText?.sthanas?.length ? (
            <EmptyState title="Sthana structure unavailable" description="Could not load Samhita chapters." />
          ) : (
            <div className="space-y-6">
              {sushrutaText.sthanas.map((st: any) => (
                <div key={st.id} className="rounded-2xl border border-gold/45 bg-cream-light p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold/30 pb-3">
                    <div>
                      <Badge variant="saffron" size="sm">Sthana {st.sort_order}</Badge>
                      <h3 className="mt-1 text-xl font-bold text-dark-teal">{st.name}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSthana(st.name);
                        setSelectedAdhyaya(undefined);
                        setActiveTab('shlokas');
                      }}
                      className="rounded-xl bg-dark-teal px-3.5 py-1.5 text-xs font-semibold text-cream hover:bg-dark-teal-light transition-colors"
                    >
                      Browse {st.name} Sutras →
                    </button>
                  </div>
                  <p className="text-sm text-warm-brown">{st.description}</p>

                  {st.adhyayas?.length > 0 && (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {st.adhyayas.map((ad: any) => (
                        <button
                          key={ad.id}
                          type="button"
                          onClick={() => {
                            setSthana(st.name);
                            setSelectedAdhyaya(ad.number);
                            setActiveTab('shlokas');
                          }}
                          className="rounded-xl border border-gold/35 bg-cream p-3.5 text-left hover:border-saffron transition-colors"
                        >
                          <div className="text-[11px] font-bold uppercase tracking-wider text-saffron-700">
                            Adhyaya {ad.number}
                          </div>
                          <div className="font-semibold text-sm text-dark-teal mt-0.5">{ad.name}</div>
                          <p className="text-xs text-warm-brown mt-1 line-clamp-2">{ad.topic_summary}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Granthas, Commentaries & Textbooks */}
      {activeTab === 'granthas' && (
        <div>
          {loadingGranthas ? (
            <LoadingSpinner label="Loading Granthas & Commentaries..." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {granthas.map((g: any) => (
                <div
                  key={g.id}
                  className="overflow-hidden rounded-2xl border border-gold/45 bg-cream-light shadow-xs flex flex-col"
                >
                  {g.image_url && (
                    <div className="h-44 w-full overflow-hidden border-b border-gold/30 bg-cream-dark">
                      <img
                        src={g.image_url}
                        alt={g.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        <Badge variant="gold" size="sm">{g.period}</Badge>
                      </div>
                      <h3 className="text-lg font-bold text-dark-teal">{g.name}</h3>
                      <p className="text-xs font-medium text-saffron-700 mt-0.5">{g.author}</p>
                      <p className="text-xs text-warm-brown mt-2 leading-relaxed">{g.description}</p>
                    </div>
                    {g.sthanas?.length > 0 && (
                      <div className="pt-3 border-t border-gold/25 flex flex-wrap gap-1">
                        {g.sthanas.map((s: any) => (
                          <Badge key={s.id} variant="teal" size="sm">{s.name}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Digitized Manuscript Explorer */}
      {activeTab === 'manuscripts' && (
        <div className="space-y-6">
          {loadingManuscripts ? (
            <LoadingSpinner label="Loading digitized manuscripts..." />
          ) : manuscripts.length === 0 ? (
            <EmptyState title="No manuscript folios loaded" description="Check backend archival manifest." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {manuscripts.map((ms: any) => (
                <div
                  key={ms.id}
                  className="group overflow-hidden rounded-2xl border border-gold/45 bg-cream-light shadow-xs hover:border-saffron transition-all flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setZoomedManuscript(ms)}
                    className="relative h-52 w-full overflow-hidden bg-cream-dark border-b border-gold/30"
                  >
                    <img
                      src={ms.image_url}
                      alt={ms.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-dark-teal-dark/85 px-2.5 py-1 text-[11px] font-medium text-cream">
                      <Eye className="h-3 w-3 text-saffron" />
                      Inspect Folio
                    </span>
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
                    <div>
                      <div className="flex flex-wrap gap-1.5 mb-1.5">
                        <Badge variant="saffron" size="sm">{ms.historical_period}</Badge>
                        <Badge variant="teal" size="sm">{ms.license}</Badge>
                      </div>
                      <h3 className="text-sm font-bold text-dark-teal line-clamp-2">{ms.title}</h3>
                      <p className="text-xs text-saffron-700 mt-0.5">{ms.grantha}</p>
                      <p className="text-xs text-warm-brown mt-1.5 line-clamp-3">{ms.transcription}</p>
                    </div>
                    <div className="pt-2 border-t border-gold/25 flex items-center justify-between text-[11px] text-warm-brown-light">
                      <span className="truncate">{ms.source_institution}</span>
                      <a
                        href={ms.source_page}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-dark-teal hover:text-saffron-700 font-medium shrink-0"
                      >
                        Wikimedia <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Manuscript Lightbox Modal */}
      {zoomedManuscript && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-teal-dark/80 p-4 backdrop-blur-sm">
          <div className="relative max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-gold/60 bg-cream-light p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge variant="saffron" size="sm">{zoomedManuscript.historical_period}</Badge>
                <h3 className="mt-1 text-xl font-bold text-dark-teal">{zoomedManuscript.title}</h3>
                <p className="text-xs text-saffron-700">{zoomedManuscript.script_and_medium} · {zoomedManuscript.source_institution}</p>
              </div>
              <button
                type="button"
                onClick={() => setZoomedManuscript(null)}
                className="rounded-lg p-1.5 text-warm-brown hover:bg-cream-dark"
                aria-label="Close manuscript viewer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={zoomedManuscript.image_url}
              alt={zoomedManuscript.title}
              className="w-full max-h-[55vh] object-contain rounded-xl border border-gold/40 bg-dark-teal-dark/10"
            />
            <div className="grid gap-3 md:grid-cols-2 text-xs">
              <div className="rounded-xl border border-gold/30 bg-cream p-3">
                <div className="font-bold text-dark-teal mb-1">Transcription &amp; Textual Scope</div>
                <p className="text-warm-brown-dark">{zoomedManuscript.transcription}</p>
              </div>
              <div className="rounded-xl border border-gold/30 bg-cream p-3">
                <div className="font-bold text-dark-teal mb-1">Archival &amp; Commentary Notes</div>
                <p className="text-warm-brown-dark">{zoomedManuscript.commentary_comparison}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
