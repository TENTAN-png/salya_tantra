import { useState } from 'react';
import { Camera, FlaskConical, Leaf, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDravyaPhotoLibrary } from '../api/dravyaPhotos';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { FilterBar } from '../components/ui/FilterBar';
import { KnowledgeCard } from '../components/ui/KnowledgeCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { DravyaPhotoCard } from '../components/viewer/DravyaPhotoCard';
import { dravyas, dravyaSearchText, plantDravyas } from '../data/dravyaCatalog';

const categories = ['Plant', 'Minerals', 'Formulation', 'Other substances'].map((kind) => ({
  value: kind,
  label: kind === 'Plant' ? 'Plants' : kind === 'Formulation' ? 'Formulations' : kind,
}));
const actionStyle = 'inline-flex items-center gap-2 rounded-xl border border-gold/45 bg-cream-light px-4 py-2 text-sm font-semibold text-dark-teal hover:border-saffron';

export default function PlantsPage() {
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState('');
  const [photoTaxon, setPhotoTaxon] = useState('');
  const [photoLimit, setPhotoLimit] = useState(24);
  const queries = useDravyaPhotoLibrary();

  const photosByTaxon = new Map(plantDravyas.map((item, index) => [item.taxon, queries[index]?.data ?? []]));
  const photoGroups = dravyas.map((item) => ({
    item, photos: [...(item.photos ?? []), ...(photosByTaxon.get(item.taxon) ?? [])],
  }));
  const largestGroup = Math.max(0, ...photoGroups.map(({ photos }) => photos.length));
  const uniquePhotos = new Map<string, { item: typeof dravyas[number]; photo: typeof photoGroups[number]['photos'][number] }>();
  for (let index = 0; index < largestGroup; index++) {
    for (const { item, photos } of photoGroups) {
      const photo = photos[index];
      if (photo && !uniquePhotos.has(photo.id)) uniquePhotos.set(photo.id, { item, photo });
    }
  }
  const visiblePhotos = [...uniquePhotos.values()].filter(({ item }) => !photoTaxon || item.slug === photoTaxon);
  const loadingPhotos = queries.some((query) => query.isLoading);
  const photosUnavailable = !loadingPhotos && queries.some((query) => query.isError);
  const query = search.trim().toLocaleLowerCase();
  const results = dravyas.filter((item) => (!kind || item.kind === kind) && dravyaSearchText(item).includes(query));

  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Materia Medica" title="Medicinal Plant & Dravya Encyclopedia"
        subtitle="Identify plants and medicinal substances, read their classical Shalya Tantra context, and inspect research and safety sources." />
      <div className="flex flex-wrap gap-2">
        <Link to="/plants/origins" className={actionStyle}><MapPin className="h-4 w-4" />Where does this medicine come from?</Link>
        <Link to="/formulations" className={actionStyle}><FlaskConical className="h-4 w-4" />Formulation Library</Link>
        <a href="#plant-photographs" className={actionStyle}><Camera className="h-4 w-4" />Photograph library</a>
      </div>

      <FilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search a Sanskrit, regional, or botanical name…"
        categories={categories} selectedCategory={kind} onCategoryChange={setKind} totalCount={results.length}
        onClearAll={() => { setSearch(''); setKind(''); }} />

      {results.length ? (
        <section aria-label="Dravya profiles" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((item) => (
            <KnowledgeCard key={item.slug} to={`/plants/${item.slug}`} title={item.name}
              sanskritTitle={item.taxon ?? item.english} description={item.identification}
              imageUrl={item.photos?.[0]?.url ?? photosByTaxon.get(item.taxon)?.[0]?.url} imageFit="contain"
              icon={<Leaf className="h-4 w-4" />} badges={[{ label: item.kind, variant: 'teal' }]}
              reference={item.family ?? item.english} />
          ))}
        </section>
      ) : <EmptyState title="No matching substances" description="Try a different botanical, Sanskrit, or regional name." />}

      <section id="plant-photographs" className="scroll-mt-24 space-y-4 border-t border-gold/35 pt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-dark-teal">Photograph library</h2>
            <p className="text-sm text-warm-brown">Species-matched <a href="https://www.inaturalist.org/" target="_blank" rel="noreferrer" className="underline">iNaturalist</a> observations and attributed Wikimedia Commons specimens.</p>
          </div>
          <Badge variant="teal">{uniquePhotos.size} distinct photo records</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="photo-species" className="text-sm font-medium text-dark-teal">Show photos for</label>
          <select id="photo-species" value={photoTaxon} onChange={(event) => { setPhotoTaxon(event.target.value); setPhotoLimit(24); }}
            className="rounded-xl border border-gold/45 bg-cream-light px-3 py-2 text-sm text-dark-teal">
            <option value="">All substances</option>
            {dravyas.map((item) => <option key={item.slug} value={item.slug}>{item.name} · {item.english}</option>)}
          </select>
        </div>
        {loadingPhotos && <p role="status" className="text-sm text-warm-brown">Loading field photographs…</p>}
        {photosUnavailable && <p role="status" className="text-sm text-warm-brown">Some field photographs are temporarily unavailable.</p>}
        {!visiblePhotos.length && !loadingPhotos && <p className="text-sm text-warm-brown">No source photographs are available for this substance.</p>}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {visiblePhotos.slice(0, photoLimit).map(({ photo }) => <DravyaPhotoCard key={photo.id} photo={photo} />)}
        </div>
        {visiblePhotos.length > photoLimit && <button type="button" onClick={() => setPhotoLimit(photoLimit + 24)} className={actionStyle}>Show more photographs</button>}
      </section>
    </div>
  );
}
