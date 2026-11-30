import { Activity, ArrowLeft, GitCompare, Stethoscope, Wrench } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getInstrumentMechanism, mechanismDescriptions } from '../data/instrumentMechanisms';
import { getInstrumentContext } from '../data/instrumentContext';
import { findInstrumentPlateByName } from '../data/instrumentPlates';
import { useInstrument } from '../api/hooks';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ShlokaViewer } from '../components/viewer/ShlokaViewer';
import { ThreeDViewer } from '../components/viewer/ThreeDViewer';

export default function InstrumentDetailPage() {
  const { slug = '' } = useParams();
  const { data: instrument, isLoading } = useInstrument(slug);

  if (isLoading) {
    return <LoadingSpinner fullPage label="Loading 3D instrument profile..." />;
  }

  if (!instrument) {
    return (
      <EmptyState
        icon={<Wrench className="h-7 w-7" />}
        title="Instrument not found"
        description={`No instrument profile found for "${slug}".`}
        action={
          <Link
            to="/instruments"
            className="inline-flex items-center gap-2 rounded-xl bg-dark-teal px-4 py-2 text-sm font-medium text-cream"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Instruments
          </Link>
        }
      />
    );
  }

  const plate = findInstrumentPlateByName(instrument.name);
  const context = getInstrumentContext(plate);
  const mechanism = plate ? getInstrumentMechanism(plate.slug) : undefined;
  const instAny = instrument as any;
  const usesList: string[] = Array.isArray(instrument.primary_uses)
    ? instrument.primary_uses
    : instAny.uses
      ? String(instAny.uses).split(',').map((s: string) => s.trim()).filter(Boolean)
      : [];

  const relatedProcedures: any[] = instAny.related_procedures?.length ? instAny.related_procedures : context.procedures;
  const relatedDiseases: any[] = instAny.related_diseases ?? [];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow={instrument.instrument_type ?? instAny.type ?? 'Instrument'}
        sanskritTitle={instrument.sanskrit_name}
        title={instrument.name}
        subtitle={instrument.short_description ?? instAny.description}
        action={
          <Link
            to={`/instruments/compare?ids=${instrument.id}`}
            className="inline-flex items-center gap-2 rounded-xl border border-gold/50 bg-cream-light px-4 py-2 text-sm font-medium text-dark-teal hover:border-saffron hover:bg-saffron-50 transition-colors"
          >
            <GitCompare className="h-4 w-4 text-saffron-700" />
            <span>Compare</span>
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ThreeDViewer
            mechanism={mechanism}
            modelUrl={instrument.model_url ?? instAny.model_3d_url}
            instrumentType={instrument.procedural_model_type ?? instrument.name}
            instrumentName={instrument.name}
            sanskritName={instrument.sanskrit_name}
            annotations={mechanism ? undefined : instrument.annotations}
          />
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-gold/45 bg-cream-light p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="gold">{instrument.instrument_type ?? instAny.type ?? 'Instrument'}</Badge>
            {(instrument.subcategory ?? instAny.category) && (
              <Badge variant="teal">{instrument.subcategory ?? instAny.category}</Badge>
            )}
            {(instrument.historical_reference ?? instAny.historical_origin) && (
              <Badge variant="brown">{instrument.historical_reference ?? instAny.historical_origin}</Badge>
            )}
          </div>

          <div>
            <h3 className="text-base font-semibold text-dark-teal mb-1">
              Classical Description
            </h3>
            <p className="text-sm leading-relaxed text-warm-brown-dark">
              {instrument.classical_description ?? instAny.description}
            </p>
          </div>

          {mechanism && <div>
            <h3 className="mb-1 text-sm font-semibold text-dark-teal">How the mechanism works</h3>
            <p className="text-sm text-warm-brown-dark">{mechanismDescriptions[mechanism.kind]}</p>
          </div>}
          {plate && (
            <figure className="overflow-hidden rounded-xl border border-gold/35 bg-cream">
              <img src={plate.image} alt={plate.name} className="mx-auto max-h-48 w-full object-contain p-3" />
              <figcaption className="border-t border-gold/30 px-3 py-2 text-xs text-warm-brown">
                {plate.source} · Figure {plate.figure}
              </figcaption>
            </figure>
          )}

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-gold/30 bg-cream p-3 text-xs">
            {instrument.material && (
              <div><span className="font-semibold text-dark-teal">Material:</span> {instrument.material}</div>
            )}
            {(instrument.dimensions_classical ?? instAny.dimensions) && (
              <div><span className="font-semibold text-dark-teal">Dimensions:</span> {instrument.dimensions_classical ?? instAny.dimensions}</div>
            )}
            {instAny.shape && (
              <div><span className="font-semibold text-dark-teal">Shape:</span> {instAny.shape}</div>
            )}
            {instrument.modern_equivalent && (
              <div><span className="font-semibold text-dark-teal">Modern Equivalent:</span> {instrument.modern_equivalent}</div>
            )}
          </div>

          {usesList.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark-teal mb-2">
                Primary Indications &amp; Uses
              </h4>
              <ul className="list-disc pl-5 space-y-1 text-sm text-warm-brown">
                {usesList.map((use) => (
                  <li key={use}>{use}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* DBMS Interconnected Entities: Procedures & Diseases */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-gold/45 bg-cream-light p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-dark-teal">
            <Stethoscope className="h-4 w-4 text-saffron-700" />
            <h3>{relatedProcedures.length ? 'Related Surgical Procedures' : 'Instrument References'}</h3>
          </div>
          {relatedProcedures.length > 0 ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {relatedProcedures.map((proc) => (
                <Link
                  key={proc.id}
                  to={`/procedures/${proc.slug}`}
                  className="rounded-xl border border-gold/30 bg-cream px-3 py-2 text-sm hover:border-saffron transition-colors"
                >
                  <div className="font-medium text-dark-teal">{proc.name}</div>
                  <div className="sanskrit text-xs text-saffron-700">{proc.sanskrit_name}</div>
                </Link>
              ))}
            </div>
          ) : (
            <Link to="/instruments" className="text-sm text-dark-teal underline">Browse the illustrated instrument catalog</Link>
          )}
          {context.source && <a href={context.source} target="_blank" rel="noreferrer" className="inline-block text-xs text-dark-teal underline">Sushruta Samhita · Sutrasthana {context.chapter}</a>}
        </div>

        <div className="rounded-2xl border border-gold/45 bg-cream-light p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-dark-teal">
            <Activity className="h-4 w-4 text-saffron-700" />
            <h3>{relatedDiseases.length ? 'Recorded Conditions (Vyadhi)' : context.condition ? 'Historical Condition Context' : 'Further Reading'}</h3>
          </div>
          {relatedDiseases.length > 0 ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {relatedDiseases.map((dis) => (
                <Link
                  key={dis.id}
                  to={`/diseases/${dis.slug}`}
                  className="rounded-xl border border-gold/30 bg-cream px-3 py-2 text-sm hover:border-saffron transition-colors"
                >
                  <div className="font-medium text-dark-teal">{dis.name_english}</div>
                  <div className="sanskrit text-xs text-saffron-700">{dis.name_sanskrit}</div>
                </Link>
              ))}
            </div>
          ) : context.condition ? (
            <div className="space-y-2">
              <Link to={`/diseases/${context.condition.slug}`} className="block text-sm font-medium text-dark-teal underline">{context.condition.name}</Link>
              <a href={context.condition.source} target="_blank" rel="noreferrer" className="inline-block text-xs text-dark-teal underline">Read the treatment chapter</a>
            </div>
          ) : (
            <Link to="/samhita" className="text-sm text-dark-teal underline">Explore Sushruta Samhita</Link>
          )}
        </div>
      </div>

      {instrument.shloka && <ShlokaViewer shloka={instrument.shloka} />}
    </div>
  );
}
