import { additionalDiseases } from '../data/clinicalEncyclopedia';
import { DiseaseStudyPanel } from '../components/viewer/ClinicalStudy';
import { Activity, ArrowLeft, FlaskConical, Leaf, Stethoscope, Wrench } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useDisease } from '../api/hooks';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ShlokaViewer } from '../components/viewer/ShlokaViewer';

export default function DiseaseDetailPage() {
  const { slug = '' } = useParams();
  const local = additionalDiseases.find((entry) => entry.slug === slug);
  const { data, isLoading } = useDisease(local ? '' : slug);
  const disease = local ?? data;

  if (isLoading) {
    return <LoadingSpinner fullPage label="Loading disease profile..." />;
  }

  if (!disease) {
    return (
      <EmptyState
        icon={<Activity className="h-7 w-7" />}
        title="Disease record not found"
        description={`No record found for "${slug}".`}
        action={
          <Link
            to="/diseases"
            className="inline-flex items-center gap-2 rounded-xl bg-dark-teal px-4 py-2 text-sm font-medium text-cream"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Vyadhi Library
          </Link>
        }
      />
    );
  }

  const disAny = disease as any;
  const linkedProcedures: any[] = disAny.linked_procedures ?? [];
  const linkedInstruments: any[] = disAny.linked_instruments ?? [];
  const linkedMedicines: any[] = disAny.linked_medicines ?? [];
  const linkedResearch: any[] = disAny.linked_research ?? [];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow={disease.category}
        sanskritTitle={disease.name_sanskrit}
        title={disease.name_english}
        subtitle={disease.definition_nirukti ?? undefined}
      />

      <div className="flex flex-wrap gap-2">
        <Badge variant="teal">{disease.body_system}</Badge>
        <Badge variant="brown">{disease.classical_reference}</Badge>
        {disease.sadhya_asadhyata && <Badge variant="saffron">{disease.sadhya_asadhyata}</Badge>}
        {disease.modern_correlation && (
          <Badge variant="gold">Modern: {disease.modern_correlation}</Badge>
        )}
      </div>

      <div className="rounded-2xl border border-gold/45 bg-cream-light p-6 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-dark-teal mb-1">Classical Description</h3>
          <p className="text-sm leading-relaxed text-warm-brown-dark">
            {disease.classical_description}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {disease.nidana?.length > 0 && (
            <div className="rounded-xl border border-gold/30 bg-cream p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark-teal mb-2">Nidana (Etiology)</h4>
              <ul className="list-disc pl-4 text-xs text-warm-brown space-y-1">
                {disease.nidana.map((n) => <li key={n}>{n}</li>)}
              </ul>
            </div>
          )}
          {disease.bheda?.length > 0 && (
            <div className="rounded-xl border border-gold/30 bg-cream p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-dark-teal mb-2">Bheda (Classical Subtypes)</h4>
              <div className="flex flex-wrap gap-1.5">
                {disease.bheda.map((b) => <Badge key={b} variant="teal" size="sm">{b}</Badge>)}
              </div>
            </div>
          )}
        </div>

        {disease.samprapti && (
          <div>
            <h4 className="text-sm font-semibold text-dark-teal">Samprapti (Pathogenesis)</h4>
            <p className="text-sm leading-relaxed text-warm-brown">{disease.samprapti}</p>
          </div>
        )}

        {disease.chikitsa_siddhanta && <div>
          <h4 className="text-sm font-semibold text-dark-teal">Chikitsa Siddhanta</h4>
          <p className="text-sm leading-relaxed text-warm-brown">
            {disease.chikitsa_siddhanta}
          </p>
        </div>}
      </div>

      <DiseaseStudyPanel disease={disease} />

      {/* DBMS Cross-links to Procedures, Instruments, Medicines, Research */}
      {!local && <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-gold/45 bg-cream-light p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-dark-teal text-sm">
            <Stethoscope className="h-4 w-4 text-saffron-700" />
            <h3>Procedures</h3>
          </div>
          {linkedProcedures.length > 0 ? (
            <ul className="space-y-2">
              {linkedProcedures.map((p) => (
                <li key={p.id}>
                  <Link to={`/procedures/${p.slug}`} className="block rounded-lg border border-gold/30 bg-cream px-3 py-2 text-xs hover:border-saffron">
                    <div className="font-semibold text-dark-teal">{p.name}</div>
                    <div className="sanskrit text-saffron-700">{p.sanskrit_name}</div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-warm-brown">None linked.</p>
          )}
        </div>

        <div className="rounded-2xl border border-gold/45 bg-cream-light p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-dark-teal text-sm">
            <Wrench className="h-4 w-4 text-saffron-700" />
            <h3>Instruments</h3>
          </div>
          {linkedInstruments.length > 0 ? (
            <ul className="space-y-2">
              {linkedInstruments.map((i) => (
                <li key={i.id}>
                  <Link to={`/instruments/${i.slug}`} className="block rounded-lg border border-gold/30 bg-cream px-3 py-2 text-xs hover:border-saffron">
                    <div className="font-semibold text-dark-teal">{i.name}</div>
                    <div className="sanskrit text-saffron-700">{i.sanskrit_name}</div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-warm-brown">None linked.</p>
          )}
        </div>

        <div className="rounded-2xl border border-gold/45 bg-cream-light p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-dark-teal text-sm">
            <Leaf className="h-4 w-4 text-saffron-700" />
            <h3>Dravyas / Herbs</h3>
          </div>
          {linkedMedicines.length > 0 ? (
            <ul className="space-y-2">
              {linkedMedicines.map((m) => (
                <li key={m.id}>
                  <Link to="/plants" className="block rounded-lg border border-gold/30 bg-cream px-3 py-2 text-xs hover:border-saffron">
                    <div className="font-semibold text-dark-teal">{m.sanskrit_name}</div>
                    <div className="italic text-warm-brown">{m.botanical_name}</div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-warm-brown">None linked.</p>
          )}
        </div>

        <div className="rounded-2xl border border-gold/45 bg-cream-light p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-dark-teal text-sm">
            <FlaskConical className="h-4 w-4 text-saffron-700" />
            <h3>Research Evidence</h3>
          </div>
          {linkedResearch.length > 0 ? (
            <ul className="space-y-2">
              {linkedResearch.map((r) => (
                <li key={r.id}>
                  <Link to="/research" className="block rounded-lg border border-gold/30 bg-cream px-3 py-2 text-xs hover:border-saffron">
                    <div className="font-semibold text-dark-teal line-clamp-2">{r.title}</div>
                    <div className="text-warm-brown">{r.source} {r.year ? `(${r.year})` : ''}</div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-warm-brown">None linked.</p>
          )}
        </div>
      </div>}

      {disease.shloka && <ShlokaViewer shloka={disease.shloka} />}
    </div>
  );
}
