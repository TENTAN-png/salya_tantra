import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Leaf, MapPin, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { get } from '../api/client';
import { HeritageMap } from '../components/viewer/HeritageMap';
import { Badge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SectionHeader } from '../components/ui/SectionHeader';

export default function HeritageAtlasPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: acharyas = [], isLoading } = useQuery({
    queryKey: ['acharyas-map'],
    queryFn: () => get<any[]>('/acharyas'),
  });

  const selected = acharyas.find((a) => a.id === selectedId) ?? acharyas[0] ?? null;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Geographical Heritage"
        sanskritTitle="भारतीय शल्य चिकित्सा भूगोल"
        title="Heritage Atlas & Sage Origins"
        subtitle="Interactive map of ancient Indian surgical centers, Acharya places of origin, and regional medical traditions."
      />

      {isLoading ? (
        <LoadingSpinner label="Loading heritage locations..." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <HeritageMap acharyas={acharyas} selectedId={selected?.id} onSelect={setSelectedId} />

          {/* Selected Location & Acharya Details */}
          <div className="lg:col-span-5 space-y-4">
            {selected && (
              <div className="rounded-2xl border border-gold/45 bg-cream-light p-6 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="saffron">{selected.period}</Badge>
                  <Badge variant="teal">{selected.heritage_location?.modern_state}</Badge>
                </div>

                <div>
                  <p className="sanskrit text-sm text-saffron-700">{selected.sanskrit_name}</p>
                  <h3 className="text-xl font-bold text-dark-teal">{selected.name}</h3>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-warm-brown-dark">
                    <MapPin className="h-4 w-4 text-saffron-700" />
                    {selected.birthplace} ({selected.heritage_location?.center_name})
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-warm-brown">
                  {selected.biography}
                </p>

                <div className="flex flex-wrap gap-2 pt-2">
                  <Link
                    to={`/acharyas/${selected.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-dark-teal px-4 py-2 text-xs font-semibold text-cream hover:bg-dark-teal-light transition-colors"
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>Full Acharya Profile</span>
                  </Link>
                  <Link
                    to="/plants"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gold/50 bg-cream px-4 py-2 text-xs font-semibold text-dark-teal hover:border-saffron transition-colors"
                  >
                    <Leaf className="h-3.5 w-3.5 text-saffron-700" />
                    <span>Regional Dravyas</span>
                  </Link>
                </div>
              </div>
            )}

            {/* Quick List of All Centers */}
            <div className="rounded-2xl border border-gold/45 bg-cream-light p-5 space-y-3">
              <h4 className="text-sm font-semibold text-dark-teal">All Recorded Sage Origins</h4>
              <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                {acharyas.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setSelectedId(a.id)}
                    className={`w-full flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                      selected?.id === a.id
                        ? 'border-saffron bg-saffron-50 text-dark-teal font-semibold'
                        : 'border-gold/30 bg-cream text-warm-brown-dark hover:border-saffron'
                    }`}
                  >
                    <span>{a.name}</span>
                    <span className="text-warm-brown">{a.birthplace}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
