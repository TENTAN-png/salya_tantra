import { additionalProcedures, procedureStudies } from '../data/clinicalEncyclopedia';
import { ProcedureStudyPanel } from '../components/viewer/ClinicalStudy';
import { Link, useParams } from 'react-router-dom';
import { Activity, ArrowLeft, Leaf, Stethoscope, Wrench } from 'lucide-react';
import { getDravya } from '../data/dravyaCatalog';
import { useProcedure } from '../api/hooks';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SectionHeader } from '../components/ui/SectionHeader';
import { getProcedureArchive, getProcedureImage } from '../data/procedureImages';
import { ArchivePlate } from '../components/viewer/ProcedureGallery';
import { ShlokaViewer } from '../components/viewer/ShlokaViewer';
import { ThreeDViewer } from '../components/viewer/ThreeDViewer';

export default function ProcedureDetailPage() {
  const { slug = '' } = useParams();
  const local = additionalProcedures.find((entry) => entry.slug === slug);
  const { data, isLoading } = useProcedure(local ? '' : slug);
  const procedure = local ?? data;

  if (isLoading) {
    return <LoadingSpinner fullPage label="Loading procedure profile..." />;
  }

  if (!procedure) {
    return (
      <EmptyState
        icon={<Stethoscope className="h-7 w-7" />}
        title="Procedure not found"
        description={`No record found for "${slug}".`}
        action={
          <Link
            to="/procedures"
            className="inline-flex items-center gap-2 rounded-xl bg-dark-teal px-4 py-2 text-sm font-medium text-cream"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Procedures
          </Link>
        }
      />
    );
  }

  const archiveKey = procedureStudies[procedure.id]?.[6];
  const plate = archiveKey ? getProcedureArchive(archiveKey) : getProcedureImage(procedure);
  const procAny = procedure as any;
  const relatedDiseases: any[] = procAny.related_diseases ?? [];
  const relatedMedicines: any[] = procAny.related_medicines ?? [];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow={procedure.category}
        sanskritTitle={procedure.sanskrit_name}
        title={procedure.name}
        subtitle={procedure.summary}
      />

      <div className="flex flex-wrap gap-2">
        <Badge variant="teal">{procedure.classical_reference}</Badge>
        {procedure.trividha_phase && (
          <Badge variant="saffron">{procedure.trividha_phase}</Badge>
        )}
        {procedure.modern_correlation && (
          <Badge variant="gold">Modern: {procedure.modern_correlation}</Badge>
        )}
      </div>

      {/* Interactive 3D Procedure Simulation + Classical Description */}
      <div className="grid gap-6 lg:grid-cols-12">
        {!local && <div className="lg:col-span-6">
          <ThreeDViewer
            procedureType={procAny.procedure_3d_type ?? procedure.name}
            instrumentName={`${procedure.name} — 3D Kinetic Simulation`}
            sanskritName={procedure.sanskrit_name}
            heightClassName="h-[400px]"
          />
        </div>}

        <div className={`${local ? 'lg:col-span-12' : 'lg:col-span-6'} rounded-2xl border border-gold/45 bg-cream-light p-6 space-y-4`}>
          <h3 className="text-lg font-semibold text-dark-teal">Classical Description</h3>
          <p className="text-sm leading-relaxed text-warm-brown-dark">
            {procedure.classical_description}
          </p>

          {procedure.indications?.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark-teal mb-1.5">
                Indications (Yogya Vyadhi)
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {procedure.indications.map((ind) => (
                  <Badge key={ind} variant="teal" size="sm">{ind}</Badge>
                ))}
              </div>
            </div>
          )}

          {procedure.contraindications?.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-saffron-700 mb-1.5">
                Contraindications (Varjya)
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {procedure.contraindications.map((c) => (
                  <Badge key={c} variant="brown" size="sm">{c}</Badge>
                ))}
              </div>
            </div>
          )}

          <p className="rounded-xl border border-saffron/30 bg-saffron-50/70 p-3 text-xs text-warm-brown">
            {procedure.educational_disclaimer}
          </p>

          {plate && <ArchivePlate key={plate.url} plate={plate} compact />}
        </div>
      </div>

      <ProcedureStudyPanel procedure={procedure} archive={plate} />

      {/* Sequential Trividha Karma Steps */}
      {procedure.steps && procedure.steps.length > 0 && (
        <div className="rounded-2xl border border-gold/45 bg-cream-light p-6 space-y-4">
          <h3 className="text-lg font-semibold text-dark-teal">Trividha Karma Workflow</h3>
          <div className="grid gap-4 md:grid-cols-3">
            {procedure.steps.map((step) => (
              <div
                key={step.step_number}
                className="rounded-xl border border-gold/35 bg-cream p-4 space-y-1.5"
              >
                <Badge variant="saffron" size="sm">Step {step.step_number}</Badge>
                <h4 className="font-semibold text-sm text-dark-teal">{step.title}</h4>
                <p className="text-xs leading-relaxed text-warm-brown">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DBMS Interconnected Entities: Instruments, Diseases, Medicines */}
      {!local && <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-gold/45 bg-cream-light p-5 space-y-3">
          <div className="flex items-center gap-2 text-dark-teal font-semibold">
            <Wrench className="h-4 w-4 text-saffron-700" />
            <h3>Instruments Used</h3>
          </div>
          {procedure.instruments && procedure.instruments.length > 0 ? (
            <ul className="space-y-2">
              {procedure.instruments.map((inst) => (
                <li key={inst.id}>
                  <Link
                    to={`/instruments/${inst.slug}`}
                    className="block rounded-xl border border-gold/30 bg-cream px-3 py-2 text-sm hover:border-saffron transition-colors"
                  >
                    <div className="font-medium text-dark-teal">{inst.name}</div>
                    <div className="sanskrit text-xs text-saffron-700">{inst.sanskrit_name}</div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-warm-brown">No linked instruments recorded.</p>
          )}
        </div>

        <div className="rounded-2xl border border-gold/45 bg-cream-light p-5 space-y-3">
          <div className="flex items-center gap-2 text-dark-teal font-semibold">
            <Activity className="h-4 w-4 text-saffron-700" />
            <h3>Indicated Diseases</h3>
          </div>
          {relatedDiseases.length > 0 ? (
            <ul className="space-y-2">
              {relatedDiseases.map((dis) => (
                <li key={dis.id}>
                  <Link
                    to={`/diseases/${dis.slug}`}
                    className="block rounded-xl border border-gold/30 bg-cream px-3 py-2 text-sm hover:border-saffron transition-colors"
                  >
                    <div className="font-medium text-dark-teal">{dis.name_english}</div>
                    <div className="sanskrit text-xs text-saffron-700">{dis.name_sanskrit}</div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-warm-brown">No linked diseases recorded.</p>
          )}
        </div>

        <div className="rounded-2xl border border-gold/45 bg-cream-light p-5 space-y-3">
          <div className="flex items-center gap-2 text-dark-teal font-semibold">
            <Leaf className="h-4 w-4 text-saffron-700" />
            <h3>Supporting Dravyas</h3>
          </div>
          {relatedMedicines.length > 0 ? (
            <ul className="space-y-2">
              {relatedMedicines.map((med) => (
                <li key={med.id}>
                  <Link
                    to={getDravya(med.sanskrit_name.toLowerCase()) ? `/plants/${med.sanskrit_name.toLowerCase()}` : "/plants"}
                    className="block rounded-xl border border-gold/30 bg-cream px-3 py-2 text-sm hover:border-saffron transition-colors"
                  >
                    <div className="font-medium text-dark-teal">{med.sanskrit_name} ({med.english_name})</div>
                    <div className="text-xs italic text-warm-brown">{med.botanical_name}</div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-warm-brown">No linked medicinal plants recorded.</p>
          )}
        </div>
      </div>}

      {procedure.shloka && <ShlokaViewer shloka={procedure.shloka} />}
    </div>
  );
}
