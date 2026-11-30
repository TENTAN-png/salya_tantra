import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, Calendar, MapPin, ScrollText, Stethoscope, Users } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { get } from '../api/client';
import { ArchivePlate } from '../components/viewer/ProcedureGallery';
import { getAcharyaImage } from '../data/acharyaImages';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SectionHeader } from '../components/ui/SectionHeader';

export default function AcharyaDetailPage() {
  const { slug = '' } = useParams();
  const { data: acharya, isLoading } = useQuery({
    queryKey: ['acharya', slug],
    queryFn: () => get<any>(`/acharyas/${encodeURIComponent(slug)}`),
    enabled: Boolean(slug),
  });

  if (isLoading) {
    return <LoadingSpinner fullPage label="Loading Acharya biography..." />;
  }

  if (!acharya) {
    return (
      <EmptyState
        icon={<Users className="h-7 w-7" />}
        title="Acharya not found"
        description={`No record found for "${slug}".`}
        action={
          <Link
            to="/acharyas"
            className="inline-flex items-center gap-2 rounded-xl bg-dark-teal px-4 py-2 text-sm font-medium text-cream"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Acharyas
          </Link>
        }
      />
    );
  }

  const image = getAcharyaImage(acharya.name);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Historical Lineage"
        sanskritTitle={acharya.sanskrit_name}
        title={acharya.name}
        subtitle={`${acharya.period} · ${acharya.birthplace || acharya.region}`}
        action={
          <Link
            to="/heritage"
            className="inline-flex items-center gap-2 rounded-xl border border-gold/50 bg-cream-light px-4 py-2 text-sm font-medium text-dark-teal hover:border-saffron transition-colors"
          >
            <MapPin className="h-4 w-4 text-saffron-700" />
            <span>View on Heritage Map</span>
          </Link>
        }
      />

      <div className="flex flex-wrap gap-2">
        <Badge variant="saffron">{acharya.period}</Badge>
        <Badge variant="teal">{acharya.birthplace}</Badge>
        <Badge variant="brown">{acharya.region}</Badge>
        {acharya.heritage_location?.center_name && (
          <Badge variant="gold">{acharya.heritage_location.center_name}</Badge>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-2xl border border-gold/45 bg-cream-light p-6 space-y-5">
          <div>
            <h3 className="text-lg font-semibold text-dark-teal mb-2">Contributions &amp; Legacy</h3>
            <p className="text-sm leading-relaxed text-warm-brown-dark">{acharya.biography}</p>
          </div>

          {acharya.guru_lineage && (
            <div className="rounded-xl border border-gold/30 bg-cream p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark-teal mb-1">
                Guru–Shishya Lineage (Parampara)
              </h4>
              <p className="text-sm text-warm-brown-dark">{acharya.guru_lineage}</p>
            </div>
          )}

          {acharya.techniques?.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark-teal mb-2">
                Key Surgical Techniques &amp; Specialties
              </h4>
              <div className="flex flex-wrap gap-2">
                {acharya.techniques.map((tech: string) => (
                  <Badge key={tech} variant="teal" size="sm">{tech}</Badge>
                ))}
              </div>
            </div>
          )}

          {acharya.historical_evidence && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark-teal mb-1">
                Historical &amp; Epigraphic Evidence
              </h4>
              <p className="text-sm text-warm-brown leading-relaxed">{acharya.historical_evidence}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-4">
          {image && <ArchivePlate key={image.url} plate={image} />}

          {/* Timeline Events */}
          <div className="rounded-2xl border border-gold/45 bg-cream-light p-5 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-dark-teal">
              <Calendar className="h-4 w-4 text-saffron-700" />
              <h3>Chronological Milestones</h3>
            </div>
            {acharya.timeline_events && acharya.timeline_events.length > 0 ? (
              <ul className="space-y-3">
                {acharya.timeline_events.map((ev: any) => (
                  <li key={ev.id} className="rounded-xl border border-gold/30 bg-cream p-3 text-xs space-y-1">
                    <div className="font-semibold text-dark-teal">{ev.title}</div>
                    <div className="text-saffron-700 font-medium">{ev.era} · {ev.location}</div>
                    <p className="text-warm-brown">{ev.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-warm-brown">No timeline events linked yet.</p>
            )}
          </div>

          {/* Cross-Links to Other Modules */}
          <div className="rounded-2xl border border-gold/45 bg-cream-light p-5 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-dark-teal">
              <BookOpen className="h-4 w-4 text-saffron-700" />
              <h3>Explore Related Modules</h3>
            </div>
            <div className="space-y-2">
              <Link
                to="/samhita"
                className="flex items-center gap-2 rounded-xl border border-gold/30 bg-cream px-3 py-2 text-xs font-medium text-dark-teal hover:border-saffron"
              >
                <ScrollText className="h-4 w-4 text-saffron-700" />
                <span>Sushruta Samhita Shlokas</span>
              </Link>
              <Link
                to="/procedures"
                className="flex items-center gap-2 rounded-xl border border-gold/30 bg-cream px-3 py-2 text-xs font-medium text-dark-teal hover:border-saffron"
              >
                <Stethoscope className="h-4 w-4 text-saffron-700" />
                <span>Ashtavidha Shastra Karma</span>
              </Link>
              <Link
                to="/heritage"
                className="flex items-center gap-2 rounded-xl border border-gold/30 bg-cream px-3 py-2 text-xs font-medium text-dark-teal hover:border-saffron"
              >
                <MapPin className="h-4 w-4 text-saffron-700" />
                <span>Geographical Heritage Atlas</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
