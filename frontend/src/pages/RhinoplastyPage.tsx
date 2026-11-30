import { Sparkles } from 'lucide-react';
import { getRhinoplastyImages } from '../data/procedureImages';
import { ProcedureGallery } from '../components/viewer/ProcedureGallery';
import { useRhinoplastyStages } from '../api/hooks';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SectionHeader } from '../components/ui/SectionHeader';

export default function RhinoplastyPage() {
  const { data: stages, isLoading } = useRhinoplastyStages();

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Reconstructive Heritage"
        sanskritTitle="नासासन्धान विधि"
        title="Historical Rhinoplasty (Nasa Sandhana)"
        subtitle="Five-stage historical reconstruction from Sushruta Samhita Sutrasthana Chapter 16 — educational heritage documentation only."
      />

      <ProcedureGallery images={getRhinoplastyImages()} />

      {isLoading ? (
        <LoadingSpinner label="Loading historical rhinoplasty stages..." />
      ) : !stages || stages.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-7 w-7" />}
          title="Nasa Sandhana stages awaiting API data"
          description="Connect the SUSHRUTA backend to explore all five historical stages, botanical adhesives, and classical verses."
        />
      ) : (
        <div className="space-y-4">
          {stages.map((stage) => (
            <div
              key={stage.id}
              className="overflow-hidden rounded-2xl border border-gold/45 bg-cream-light p-6 grid gap-4 md:grid-cols-12 items-center"
            >
              {stage.image_url && (
                <div className="md:col-span-3 h-36 overflow-hidden rounded-xl border border-gold/30 bg-cream-dark">
                  <img src={stage.image_url} alt={stage.title} loading="lazy" className="h-full w-full object-cover" />
                </div>
              )}
              <div className={`${stage.image_url ? 'md:col-span-9' : 'md:col-span-12'} space-y-2`}>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="saffron">Stage {stage.stage_number}</Badge>
                  <Badge variant="teal">{stage.classical_reference}</Badge>
                </div>
                <h3 className="text-lg font-bold text-dark-teal">{stage.title}</h3>
                <p className="text-sm leading-relaxed text-warm-brown-dark">
                  {stage.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
