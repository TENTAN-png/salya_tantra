import { Activity, ArrowLeft, BookOpen, GitCompare, Stethoscope, Wrench } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useInstrument, useInstruments } from '../api/hooks';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ThreeDViewer } from '../components/viewer/ThreeDViewer';
import { getInstrumentMechanism, mechanismDescriptions } from '../data/instrumentMechanisms';
import { getInstrumentContext } from '../data/instrumentContext';
import { getInstrumentPlate, instrumentPlates } from '../data/instrumentPlates';
import reliefs from '../data/instrument_reliefs.json';
import type { InstrumentRelief } from '../components/viewer/ThreeDViewer';

const reliefBySlug: Record<string, InstrumentRelief> = reliefs;

interface RelatedItem {
  id: string;
  slug: string;
  name?: string;
  name_english?: string;
  sanskrit_name?: string;
  name_sanskrit?: string;
}

function RelationList({ items, route }: { items: readonly RelatedItem[]; route: string }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {items.map((item) => (
        <Link key={item.id} to={`/${route}/${item.slug}`} className="rounded-xl border border-gold/30 bg-cream px-3 py-2 text-sm hover:border-saffron">
          <div className="font-medium text-dark-teal">{item.name ?? item.name_english}</div>
          <div className="sanskrit text-xs text-saffron-700">{item.sanskrit_name ?? item.name_sanskrit}</div>
        </Link>
      ))}
    </div>
  );
}

export default function InstrumentPlatePage() {
  const { slug = '' } = useParams();
  const plate = getInstrumentPlate(slug);
  const { data: catalog } = useInstruments();
  const familySlug = plate?.slug.replace(/-form-\d+$/, '');
  const familyName = familySlug ? getInstrumentPlate(familySlug)?.name : undefined;
  const base = catalog?.items.find((item) => item.name === familyName);
  const { data: profile } = useInstrument(base?.slug ?? '');
  const familyProfile = profile as (typeof profile & { related_procedures?: RelatedItem[]; related_diseases?: RelatedItem[] });
  const context = getInstrumentContext(plate);
  const relatedProcedures = context.procedures.length ? context.procedures : familyProfile?.related_procedures ?? [];
  const relatedDiseases = familyProfile?.related_diseases ?? [];
  const mechanism = getInstrumentMechanism(slug);
  const category = plate?.kind === 'Reference' ? 'Reference instrument' : plate?.kind;
  const uses = context.procedures.length ? context.procedures.map((topic) => topic.sanskrit_name) : profile?.primary_uses ?? [];
  const sameSource = instrumentPlates.filter((item) => item.source === plate?.source && item.slug !== slug);
  const relatedFigures = [
    ...sameSource.filter((item) => item.slug.replace(/-form-\d+$/, '') === familySlug),
    ...sameSource.filter((item) => item.slug.replace(/-form-\d+$/, '') !== familySlug),
  ].slice(0, 4);
  const backLink = (
    <Link to="/instruments" className="inline-flex items-center gap-2 rounded-xl border border-gold/50 bg-cream-light px-4 py-2 text-sm font-medium text-dark-teal hover:border-saffron">
      <ArrowLeft className="h-4 w-4" />
      Back to Yantras &amp; Shastras
    </Link>
  );

  if (!plate) {
    return <EmptyState icon={<Wrench className="h-7 w-7" />} title="Instrument plate item not found" description="Return to the instrument catalogue to choose a plate item." action={backLink} />;
  }

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow={category} title={plate.name} action={
        <div className="flex flex-wrap gap-2">
          {backLink}
          <Link to={`/instruments/compare?ids=${encodeURIComponent(`plate:${plate.slug}`)}`} className="inline-flex items-center gap-2 rounded-xl border border-gold/50 bg-cream-light px-4 py-2 text-sm font-medium text-dark-teal hover:border-saffron">
            <GitCompare className="h-4 w-4" />
            Compare
          </Link>
        </div>
      } />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <ThreeDViewer key={plate.slug} instrumentName={plate.name} relief={reliefBySlug[plate.slug]} mechanism={mechanism} />
          <p className="text-xs text-warm-brown">{mechanism
            ? 'Interpretive reconstruction from the plate. Dimensions and finishes are illustrative.'
            : 'Static source-image relief. Depth and finishes are illustrative.'}</p>
        </div>

        <section className="space-y-4 rounded-2xl border border-gold/45 bg-cream-light p-6">
          <div className="flex flex-wrap gap-2">
            <Badge variant="gold">{category}</Badge>
            <Badge variant="brown">{plate.source} · Figure {plate.figure}</Badge>
          </div>
          <div>
            <h2 className="mb-1 text-base font-semibold text-dark-teal">{plate.kind === 'Reference' ? 'Instrument Description' : 'Classical Description'}</h2>
            <p className="text-sm leading-relaxed text-warm-brown-dark">{plate.description}</p>
          </div>
          {mechanism && <div>
            <h3 className="mb-1 text-sm font-semibold text-dark-teal">How the mechanism works</h3>
            <p className="text-sm text-warm-brown-dark">{mechanismDescriptions[mechanism.kind]}</p>
          </div>}
          {(profile?.material || profile?.dimensions_classical || profile?.modern_equivalent || plate.aliases.length > 0) && (
            <dl className="grid gap-3 rounded-xl border border-gold/30 bg-cream p-3 text-xs sm:grid-cols-2">
              {profile?.material && <div><dt className="font-semibold text-dark-teal">Family material</dt><dd>{profile.material}</dd></div>}
              {profile?.dimensions_classical && <div><dt className="font-semibold text-dark-teal">Family dimensions</dt><dd>{profile.dimensions_classical}</dd></div>}
              {profile?.modern_equivalent && <div><dt className="font-semibold text-dark-teal">Modern equivalent</dt><dd>{profile.modern_equivalent}</dd></div>}
              {plate.aliases.length > 0 && <div><dt className="font-semibold text-dark-teal">Other names</dt><dd>{plate.aliases.join(', ')}</dd></div>}
            </dl>
          )}
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-dark-teal">Primary Indications &amp; Uses</h3>
            {uses.length > 0 ? (
              <ul className="list-disc space-y-1 pl-5 text-sm text-warm-brown">
                {uses.map((use) => <li key={use}>{use}</li>)}
              </ul>
            ) : <p className="text-xs text-warm-brown">The source image does not specify clinical uses.</p>}
          </div>
          <figure className="overflow-hidden rounded-xl border border-gold/35 bg-cream">
            <img src={plate.image} alt={plate.name} className="mx-auto max-h-48 w-full object-contain p-3" />
            <figcaption className="border-t border-gold/30 px-3 py-2 text-xs text-warm-brown">Original figure · {plate.source}</figcaption>
          </figure>
        </section>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {relatedProcedures.length > 0 ? (
          <section className="space-y-3 rounded-2xl border border-gold/45 bg-cream-light p-5">
            <h2 className="flex items-center gap-2 font-semibold text-dark-teal"><Stethoscope className="h-4 w-4 text-saffron-700" />Related Surgical Procedures</h2>
            <RelationList items={relatedProcedures} route="procedures" />
            {context.source && <a href={context.source} target="_blank" rel="noreferrer" className="inline-block text-xs text-dark-teal underline">Sushruta Samhita · Sutrasthana {context.chapter}</a>}
          </section>
        ) : (
          <section className="space-y-3 rounded-2xl border border-gold/45 bg-cream-light p-5">
            <h2 className="flex items-center gap-2 font-semibold text-dark-teal"><BookOpen className="h-4 w-4 text-saffron-700" />Source and Identification</h2>
            <p className="text-sm text-warm-brown">{plate.source} · Figure {plate.figure}</p>
            {context.source && <a href={context.source} target="_blank" rel="noreferrer" className="text-sm text-dark-teal underline">Read Sutrasthana chapter {context.chapter}</a>}
          </section>
        )}

        {relatedDiseases.length > 0 || context.condition ? (
          <section className="space-y-3 rounded-2xl border border-gold/45 bg-cream-light p-5">
            <h2 className="flex items-center gap-2 font-semibold text-dark-teal"><Activity className="h-4 w-4 text-saffron-700" />{relatedDiseases.length ? 'Recorded Conditions (Vyadhi)' : 'Historical Condition Context'}</h2>
            <RelationList items={relatedDiseases.length ? relatedDiseases : context.condition ? [context.condition] : []} route="diseases" />
            {context.condition && <a href={context.condition.source} target="_blank" rel="noreferrer" className="inline-block text-xs text-dark-teal underline">Read the treatment chapter</a>}
            {context.condition?.slug === 'abscess' && !relatedDiseases.length && <p className="text-xs text-warm-brown">The treatment chapter discusses abscess drainage generally.</p>}
          </section>
        ) : (
          <section className="space-y-3 rounded-2xl border border-gold/45 bg-cream-light p-5">
            <h2 className="flex items-center gap-2 font-semibold text-dark-teal"><Wrench className="h-4 w-4 text-saffron-700" />Other Figures From This Source</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {relatedFigures.map((item) => (
                <Link key={item.slug} to={`/instruments/plate/${item.slug}`} className="rounded-xl border border-gold/30 bg-cream px-3 py-2 text-sm text-dark-teal hover:border-saffron">{item.name}</Link>
              ))}
              {relatedFigures.length === 0 && <Link to="/instruments" className="text-sm text-dark-teal underline">Browse the instrument catalog</Link>}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
