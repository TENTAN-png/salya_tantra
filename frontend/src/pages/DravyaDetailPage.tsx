import { useState, type ReactNode } from 'react';
import { ArrowLeft, MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useDravyaPhotos } from '../api/dravyaPhotos';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { SectionHeader } from '../components/ui/SectionHeader';
import { DravyaPhotoCard } from '../components/viewer/DravyaPhotoCard';
import { formulations } from '../data/formulationCatalog';
import { getDravya, type DravyaSource } from '../data/dravyaCatalog';

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-4 rounded-2xl border border-gold/40 bg-cream-light p-5 sm:p-6">
      <h2 className="text-xl font-semibold text-dark-teal">{title}</h2>
      {children}
    </section>
  );
}

function Fields({ fields }: { fields: [string, string | undefined][] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {fields.map(([label, value]) => (
        <div key={label} className="rounded-xl border border-gold/25 bg-cream p-3">
          <dt className="text-xs font-semibold text-dark-teal">{label}</dt>
          <dd className="mt-1 text-sm leading-relaxed text-warm-brown-dark">{value || 'Not documented in this profile'}</dd>
        </div>
      ))}
    </dl>
  );
}

function Sources({ sources }: { sources: DravyaSource[] }) {
  return (
    <ul className="space-y-2">
      {sources.map(({ url, label }) => <li key={url}><a href={url} target="_blank" rel="noreferrer" className="text-sm font-medium text-dark-teal underline underline-offset-2">{label}</a></li>)}
    </ul>
  );
}

export default function DravyaDetailPage() {
  const { slug = '' } = useParams();
  const item = getDravya(slug);
  const { data = [], isLoading } = useDravyaPhotos(item);
  const [photoLimit, setPhotoLimit] = useState(8);
  const back = <Link to="/plants" className="inline-flex items-center gap-2 text-sm font-semibold text-dark-teal"><ArrowLeft className="h-4 w-4" /> All dravyas</Link>;

  if (!item) return <EmptyState title="Dravya not found" description="Select a substance from the encyclopedia." action={back} />;

  const photos = [...new Map([...(item.photos ?? []), ...data].map((photo) => [photo.id, photo])).values()];
  const featured = photos[0];
  const plant = Boolean(item.taxon);
  const tabs = [
    ['identification', 'Identification'], ['botany', plant ? 'Botany' : 'Composition'], ['ayurveda', 'Ayurvedic properties'],
    ['science', 'Research & safety'], ['shalya', 'Shalya Tantra'], ['photos', 'Photographs'],
  ];
  const properties = item.properties ?? {};
  const linkedFormulations = formulations.filter((entry) => entry.ingredients.some(([, , ingredient]) => ingredient === item.slug));

  return (
    <div className="space-y-5">
      <SectionHeader eyebrow={item.kind} title={item.name} subtitle={item.taxon ? `${item.english} · ${item.taxon}` : item.english} action={back} />
      <nav aria-label="Profile sections" className="flex flex-wrap gap-2">
        {tabs.map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-full border border-gold/45 bg-cream-light px-3 py-1.5 text-sm text-dark-teal hover:border-saffron">{label}</a>)}
      </nav>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <Section id="identification" title="Identification">
            <p className="text-sm leading-relaxed text-warm-brown-dark">{item.identification}</p>
            <Fields fields={[['Sanskrit name', item.name], ['Sanskrit synonyms', item.synonyms], ['Hindi', item.hindi], ['Kannada', item.kannada], ...Object.entries(item.otherNames ?? {}), ...(plant ? [['Botanical name', item.taxon], ['Botanical family', item.family]] as [string, string | undefined][] : [])]} />
            {item.botanicalSource && <Sources sources={[{ label: 'Check botanical identity and distribution at Kew', url: item.botanicalSource }]} />}
          </Section>

          <Section id="botany" title={plant ? 'Botanical information' : 'Composition & source'}>
            {item.parts && <Fields fields={Object.entries(item.parts)} />}
            {plant && <Fields fields={[['Habitat', item.habitat], ['Cultivation', item.cultivation], ['Distribution and availability in India', item.distribution]]} />}
            {item.components && <div className="flex flex-wrap gap-2">
              {item.components.map((slug) => <Link key={slug} to={`/plants/${slug}`} className="rounded-xl border border-gold/40 px-4 py-2 text-sm font-semibold text-dark-teal">{getDravya(slug)?.name ?? slug}</Link>)}
            </div>}
            {plant && <Link to={`/plants/origins?plant=${item.slug}`} className="inline-flex items-center gap-2 text-sm font-semibold text-dark-teal underline"><MapPin className="h-4 w-4" /> Explore this plant’s origin records</Link>}
          </Section>

          <Section id="ayurveda" title="Ayurvedic properties">
            <Fields fields={[['Rasa', properties.rasa], ['Guna', properties.guna], ['Virya', properties.virya], ['Vipaka', properties.vipaka], ['Prabhava', properties.prabhava], ['Traditional karma', item.karma]]} />
          </Section>

          <Section id="science" title="Scientific information & safety">
            <Fields fields={[['Active chemical constituents', item.chemistry], ['Pharmacological findings', item.pharmacology], ['Clinical evidence', item.clinical], ['Safety context', item.safety], ['Toxicity', item.toxicity], ['Adverse effects', item.adverse], ['Contraindications', item.contraindications], ['Drug interactions', item.interactions]]} />
            <p className="text-xs text-warm-brown">Missing information in this profile does not establish safety or efficacy.</p>
            <Sources sources={item.science ?? []} />
            <a href={`https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(item.taxon ?? item.english)}`} target="_blank" rel="noreferrer" className="text-sm font-medium text-dark-teal underline">Search published research in PubMed</a>
          </Section>

          <Section id="shalya" title="Shalya Tantra relevance">
            <p className="text-sm leading-relaxed text-warm-brown-dark">{item.uses}</p>
            <Fields fields={[['Vrana Shodhana', item.karma?.includes('Vrana Shodhana') ? 'Recorded in the traditional action list for this dravya.' : undefined], ['Vrana Ropana', item.karma?.includes('Vrana Ropana') ? 'Recorded in the traditional action list for this dravya.' : undefined]]} />
            {item.formulations?.length ? <div>
              <h3 className="mb-2 text-sm font-semibold text-dark-teal">Related formulations</h3>
              <div className="flex flex-wrap gap-2">{item.formulations.map((name) => <Badge key={name} variant="teal">{name}</Badge>)}</div>
            </div> : null}
            {linkedFormulations.length > 0 && <div>
              <h3 className="mb-2 text-sm font-semibold text-dark-teal">Formulation Library profiles</h3>
              <div className="flex flex-wrap gap-3">
                {linkedFormulations.map((entry) => <Link key={entry.slug} to={`/formulations/${entry.slug}`} className="text-sm font-medium text-dark-teal underline">{entry.name}</Link>)}
              </div>
            </div>}
            {item.related?.length ? <div>
              <h3 className="mb-2 text-sm font-semibold text-dark-teal">Related procedures</h3>
              <div className="flex flex-wrap gap-3">{item.related.map(([name, procedure]) => <Link key={procedure} to={`/procedures/${procedure}`} className="text-sm font-medium text-dark-teal underline">{name}</Link>)}</div>
            </div> : null}
            <Sources sources={item.classical ?? []} />
          </Section>
        </div>
        <aside className="space-y-3 lg:sticky lg:top-20">
          {featured && <DravyaPhotoCard key={featured.id} photo={featured} />}
          {plant && (
            <Link to={`/plants/origins?plant=${item.slug}`} className="flex items-center gap-2 rounded-xl border border-gold/45 bg-cream-light px-4 py-3 text-sm font-semibold text-dark-teal hover:border-saffron">
              <MapPin className="h-4 w-4 text-saffron-700" /> Where does this medicine come from?
            </Link>
          )}
        </aside>
      </div>

      <Section id="photos" title={`Photographs (${photos.length})`}>
        {isLoading && <p role="status" className="text-sm text-warm-brown">Loading field photographs…</p>}
        {photos.length === 0 && !isLoading && <p className="text-sm text-warm-brown">No verified photo is available for this entry.</p>}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {photos.slice(0, photoLimit).map((photo) => <DravyaPhotoCard key={photo.id} photo={photo} />)}
        </div>
        {photos.length > photoLimit && <button type="button" onClick={() => setPhotoLimit(photoLimit + 8)} className="rounded-xl border border-gold/45 px-4 py-2 text-sm font-semibold text-dark-teal">Show more photographs</button>}
      </Section>
    </div>
  );
}
