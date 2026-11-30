import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { diseaseStudies, images, procedureStudies, sutra } from '../../data/clinicalEncyclopedia';
import { formulations } from '../../data/formulationCatalog';
import type { Disease, ProcedureImage, SurgicalProcedure } from '../../types';
import { ArchivePlate } from './ProcedureGallery';

const panel = 'space-y-4 rounded-2xl border border-gold/45 bg-cream-light p-5 sm:p-6';
const link = 'font-semibold text-dark-teal underline underline-offset-4';

function StudyFields({ rows }: { rows: [string, string | undefined | null][] }) {
  return <dl className="grid gap-3 sm:grid-cols-2">
    {rows.filter(([, value]) => value).map(([label, value]) => (
      <div key={label} className="rounded-xl border border-gold/30 bg-cream p-4">
        <dt className="font-semibold text-dark-teal">{label}</dt>
        <dd className="mt-1 text-sm leading-relaxed text-warm-brown">{value}</dd>
      </div>
    ))}
  </dl>;
}

function FormulationLinks({ kind, id }: { kind: 'procedures' | 'diseases'; id: string }) {
  const procedureAliases: Record<string, string> = { '9': 'kshara', '14': 'paschatkarma', '15': 'nasa-sandhana', 'vrana-management': 'paschatkarma', 'wound-management': 'paschatkarma', dressing: 'paschatkarma' };
  const alias = kind === 'procedures' ? procedureAliases[id] : id === 'vrana' ? '4' : undefined;
  const entries = formulations.filter((item) =>
    (kind === 'procedures' ? item.procedures : item.diseases).some(([, target]) => target === id || target === alias)
    || (kind === 'procedures' && id === 'ksharasutra' && item.slug === 'apamarga-ksharasutra'));
  if (!entries.length) return null;
  return <div className="space-y-2">
    <h3 className="font-semibold text-dark-teal">Related formulations</h3>
    <ul className="flex flex-wrap gap-3">
      {entries.map((entry) => <li key={entry.slug}><Link className={link} to={'/formulations/' + entry.slug}>{entry.name}</Link></li>)}
    </ul>
  </div>;
}

function StudySequence({ stages }: { stages: [string, string, ProcedureImage?][] }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % stages.length), 5500);
    return () => window.clearInterval(timer);
  }, [playing, stages.length]);

  const plate = stages[active][2];
  return <section className={panel}>
    <h2 className="text-xl font-semibold text-dark-teal">Illustrated study sequence</h2>
    <div className="grid gap-4 md:grid-cols-2">
      {plate && <ArchivePlate key={plate.url} plate={plate} />}
      <div className="flex min-h-52 flex-col justify-between gap-4 rounded-xl bg-[#0b393a] p-5 text-cream">
        <div className="flex flex-wrap gap-2" aria-label="Study stages">
          {stages.map(([label], index) => <button key={label} type="button" aria-pressed={index === active}
            onClick={() => { setPlaying(false); setActive(index); }}
            className={index === active ? 'rounded-lg bg-cream px-3 py-2 text-sm text-dark-teal' : 'rounded-lg border border-cream/45 px-3 py-2 text-sm'}>{label}</button>)}
        </div>
        <div className="relative h-1 overflow-hidden rounded bg-cream/25" aria-hidden="true">
          <div className="h-full rounded bg-saffron transition-[width] duration-500 motion-reduce:transition-none" style={{ width: ((active + 1) / stages.length * 100) + '%' }} />
        </div>
        <div aria-live={playing ? 'off' : 'polite'}>
          <h3 className="font-semibold text-saffron">{stages[active][0]}</h3>
          <p className="mt-2 text-sm leading-relaxed">{stages[active][1]}</p>
        </div>
        <button type="button" onClick={() => setPlaying(!playing)} className="self-start rounded-lg border border-cream/45 px-3 py-2 text-sm">{playing ? 'Pause' : 'Play sequence'}</button>
      </div>
    </div>
    <details className="text-sm text-warm-brown">
      <summary className="cursor-pointer font-semibold text-dark-teal">Transcript</summary>
      <ol className="mt-3 list-decimal space-y-2 pl-5">
        {stages.map(([label, caption]) => <li key={label}><strong>{label}</strong> {caption}</li>)}
      </ol>
    </details>
  </section>;
}

export function ProcedureStudyPanel({ procedure, archive }: { procedure: SurgicalProcedure; archive?: ProcedureImage }) {
  const study = procedureStudies[procedure.id];
  if (!study) return null;
  const [term, , concept, anatomy, source, imageKey, , research] = study;
  const plate = images[imageKey];
  const woundRepair = research === images.repair.source_page;
  return <>
    <section className={panel}>
      <h2 className="text-xl font-semibold text-dark-teal">Historical and anatomical context</h2>
      <StudyFields rows={[
        ['Terminology', term], ['Classical principle', concept], ['Relevant anatomy', anatomy],
        ['Historical geographical association', procedure.geographical_origin],
        ['Modern clinical comparison', procedure.modern_correlation],
        ['Evidence and limitations', procedure.id === 'ksharasutra'
          ? 'The 1991 multicentre trial compared medicated thread with surgery. Its era, patient selection and follow-up matter when interpreting the findings.'
          : 'The historical description records a category or practice. A modern comparison requires its own evidence and clinical context.'],
      ]} />
      <div className="flex flex-wrap gap-4 text-sm">
        <Link className={link} to="/acharyas/1">Acharya Sushruta</Link>
        <a className={link} href={source} target="_blank" rel="noreferrer">Classical reading</a>
        <a className={link} href={sutra(5)} target="_blank" rel="noreferrer">Preparation and aftercare in Trividha Karma</a>
        {research && <a className={link} href={research} target="_blank" rel="noreferrer">{procedure.id === 'ksharasutra' ? 'ICMR clinical trial' : 'Modern tissue repair reference'}</a>}
        {woundRepair && <a className={link} href="https://www.youtube.com/watch?v=7qgyBZFaIds" target="_blank" rel="noreferrer">Educational video on skin healing</a>}
      </div>
      <FormulationLinks kind="procedures" id={procedure.id} />
    </section>
    <StudySequence key={procedure.id} stages={[
      ['Context', concept, archive ?? plate], ['Anatomy', anatomy, plate ?? archive],
      ['Follow-up', woundRepair ? 'Tissue repair includes inflammation, new tissue formation and remodelling.' : 'Compare the historical emphasis on observation and recovery with modern assessment of tissue response.', woundRepair ? images.repair : plate ?? archive],
    ]} />
  </>;
}

export function DiseaseStudyPanel({ disease }: { disease: Disease }) {
  const study = diseaseStudies[disease.id];
  if (!study) return null;
  const [term, correlation, classical, pathology, assessment, differential, source, reference, gallery, procedures] = study;
  return <section className={panel}>
    <h2 className="text-xl font-semibold text-dark-teal">Clinical knowledge and classical context</h2>
    <StudyFields rows={[
      ['Sanskrit terminology', term], ['Contemporary correlation', correlation], ['Classical understanding', classical],
      ['Synonyms', disease.synonyms?.join(', ')], ['Purvarupa', disease.purvarupa?.join(', ')],
      ['Rupa', disease.rupa?.join(', ')], ['Dosha', disease.dosha_involvement?.join(', ')],
      ['Dushya', disease.dushya_involvement?.join(', ')], ['Srotas', disease.srotas],
      ['Modern pathology', pathology], ['Examination and investigations', assessment], ['Differential diagnosis', differential],
      ['Evidence and limitations', 'The modern condition is a teaching comparison. Classical categories and contemporary diagnoses may have different boundaries.'],
    ]} />
    <div className="grid gap-4 sm:grid-cols-2">
      {gallery.map((key) => <ArchivePlate key={key} plate={images[key]} />)}
    </div>
    <div className="flex flex-wrap gap-4 text-sm">
      <a className={link} href={source} target="_blank" rel="noreferrer">Classical reading</a>
      <a className={link} href={reference} target="_blank" rel="noreferrer">Contemporary clinical reference</a>
      {disease.id === '1' && <a className={link} href="https://pubmed.ncbi.nlm.nih.gov/1937599/" target="_blank" rel="noreferrer">ICMR clinical trial</a>}
    </div>
    {procedures.length > 0 && <div className="space-y-2">
      <h3 className="font-semibold text-dark-teal">Related procedure studies</h3>
      <ul className="flex flex-wrap gap-3">
        {procedures.map((id) => <li key={id}><Link className={link} to={'/procedures/' + id}>{procedureStudies[id][0]}</Link></li>)}
      </ul>
    </div>}
    <FormulationLinks kind="diseases" id={disease.id} />
  </section>;
}
