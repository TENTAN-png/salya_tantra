import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, FlaskConical } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useDravyaPhotoLibrary, useTaxonPhotoLibrary } from '../api/dravyaPhotos';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { FilterBar } from '../components/ui/FilterBar';
import { SectionHeader } from '../components/ui/SectionHeader';
import { DravyaPhotoCard } from '../components/viewer/DravyaPhotoCard';
import { FormulationBodyMap } from '../components/viewer/FormulationBodyMap';
import { getDravya, plantDravyas, type DravyaPhoto } from '../data/dravyaCatalog';
import { formulations, getFormulation, type Formulation } from '../data/formulationCatalog';

const panel = 'space-y-4 rounded-2xl border border-gold/40 bg-cream-light p-5 sm:p-6';
const action = 'inline-flex items-center gap-2 rounded-xl border border-gold/45 bg-cream-light px-4 py-2 text-sm font-semibold text-dark-teal hover:border-saffron';
const ingredientCovers: Record<string, string> = {
  'jatyaadi-ghrita': 'ghrita',
  'apamarga-kshara': 'apamarga',
  'apamarga-ksharasutra': 'haridra',
  'tila-kalka': 'tila',
  'triphala-kvatha': 'haritaki',
  'triphala-guggulu': 'guggulu',
  'nasa-sandhana-dressing': 'yashtimadhu',
  'madhu-ghrita': 'madhu',
};
const materialPhotos: Record<string, DravyaPhoto> = {
  'panchavalkala-kvatha': { id: 'ficus-benghalensis-amritsar', title: 'Ficus benghalensis · source tree for Nyagrodha bark', credit: 'MaplesyrupSushi', license: 'CC BY-SA 4.0',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Photograph_of_a_Ficus_benghalensis_tree_in_Amritsar%2C_Punjab%2C_India%2C_8_April_2023.jpg/960px-Photograph_of_a_Ficus_benghalensis_tree_in_Amritsar%2C_Punjab%2C_India%2C_8_April_2023.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Photograph_of_a_Ficus_benghalensis_tree_in_Amritsar%2C_Punjab%2C_India%2C_8_April_2023.jpg' },
  'jatyaadi-taila': { id: 'Sesame-oil.jpg', title: 'Sesame oil · vehicle used in Jatyadi Taila', credit: 'Adam Engelhart', license: 'CC BY-SA 2.0',
    url: 'https://upload.wikimedia.org/wikipedia/commons/f/fb/Sesame-oil.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Sesame-oil.jpg' },
  'vrana-varti': { id: 'Cotton_wicks.jpg', title: 'Cotton wicks · example of the carrier form', credit: 'Rajesh Dangi', license: 'CC BY-SA 3.0',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Cotton_wicks.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Cotton_wicks.jpg' },
};
const coverPhoto = (slug: string) => materialPhotos[slug] ?? getDravya(ingredientCovers[slug])?.photos?.[0];
const forms = [...new Set(formulations.map(({ form }) => form))].map((label) => ({ label, value: label }));
const focuses = [
  { label: 'Vrana Shodhana', value: 'shodhana' },
  { label: 'Vrana Ropana', value: 'ropana' },
  { label: 'Procedure-specific', value: 'procedure' },
];

const ingredientId = ([name, , key, taxon]: Formulation['ingredients'][number]) =>
  key ?? taxon ?? name;

const ingredientPath = (id: string) => `/formulations/ingredients/${encodeURIComponent(id)}`;
const coverIngredients: Record<string, string> = {
  ...ingredientCovers,
  'jatyaadi-taila': 'tila',
  'panchavalkala-kvatha': 'Ficus benghalensis',
  'vrana-varti': 'Varti carrier',
};

function useIngredientPhotos(entries: Formulation[]) {
  const ingredients = entries.flatMap(({ ingredients }) => ingredients);
  const keys = new Set(ingredients.flatMap(([, , key]) => key ? [key] : []));
  const queries = useDravyaPhotoLibrary(keys);
  const bySlug = new Map(plantDravyas.map(({ slug }, index) => [slug, queries[index]?.data ?? []]));
  const groups = [...keys].map((id) => ({
    id, images: [...(getDravya(id)?.photos ?? []), ...(bySlug.get(id) ?? [])],
  }));
  const taxa = [...new Set(ingredients.flatMap(([, , , taxon]) => taxon ? [taxon] : []))];
  const taxonQueries = useTaxonPhotoLibrary(taxa);
  groups.push(...taxa.map((id, index) => ({ id, images: taxonQueries[index]?.data ?? [] })));
  const covers = entries.flatMap(({ slug }) => materialPhotos[slug]
    ? [{ photo: materialPhotos[slug], id: coverIngredients[slug] }] : []);
  const photos = new Map(covers.map((record) => [record.photo.id, record]));
  const limit = Math.max(0, ...groups.map(({ images }) => images.length));
  for (let index = 0; index < limit; index++) {
    for (const { id, images } of groups) {
      const photo = images[index];
      if (photo && !photos.has(photo.id)) photos.set(photo.id, { photo, id });
    }
  }
  return { photos: [...photos.values()], loading: [...queries, ...taxonQueries].some((query) => query.isLoading) };
}

function IngredientGallery({ entries }: { entries: Formulation[] }) {
  const { photos, loading } = useIngredientPhotos(entries);
  const [limit, setLimit] = useState(16);
  const { hash } = useLocation();
  const hasGallery = photos.length > 0 || loading;

  useEffect(() => {
    if (hasGallery && hash === '#ingredients-and-materials') {
      document.getElementById('ingredients-and-materials')?.scrollIntoView();
    }
  }, [hasGallery, hash]);

  if (!photos.length && !loading) return null;

  return (
    <section id="ingredients-and-materials" className={`${panel} scroll-mt-24`}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-semibold text-dark-teal">Ingredients &amp; Materials</h2>
          <p className="text-sm text-warm-brown">Select an image to see the ingredient and the formulations that use it.</p>
        </div>
        <Badge variant="teal">{photos.length} images</Badge>
      </div>
      {loading && <p role="status" className="text-sm text-warm-brown">Loading additional field photographs…</p>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {photos.slice(0, limit).map(({ photo, id }) => <DravyaPhotoCard key={photo.id} photo={photo} to={ingredientPath(id)} />)}
      </div>
      {photos.length > limit && <button type="button" className={action} onClick={() => setLimit((current) => current + 16)}>Show more images</button>}
    </section>
  );
}

export default function FormulationsPage() {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState('');
  const [focus, setFocus] = useState('');
  const heroPhotos = ['jatyaadi-taila', 'jatyaadi-ghrita', 'apamarga-kshara', 'triphala-guggulu']
    .map((slug) => ({ slug, photo: coverPhoto(slug) }));
  const term = search.trim().toLocaleLowerCase();
  const results = formulations.filter((entry) => {
    const text = [entry.name, entry.sanskrit, entry.form, entry.properties, entry.indications, ...entry.ingredients.flat()].join(' ').toLocaleLowerCase();
    const matchesFocus = focus === 'procedure' ? entry.site !== 'skin' || entry.form === 'Kshara Dravya'
      : !focus || text.includes(focus);
    return (!form || entry.form === form) && matchesFocus && text.includes(term);
  });

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-gold/35 bg-[#0b393a] text-cream">
        <div className="grid md:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4 p-6 sm:p-8">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-saffron"><FlaskConical className="h-4 w-4" /> Shalya Tantra · Materia Medica</p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Ayurvedic Formulation Library</h1>
            <p className="max-w-lg text-sm leading-relaxed text-cream/90">Explore classical oils, ghritas, wicks, pastes, decoctions, and procedure-specific preparations through ingredient profiles and body maps.</p>
            <a href="#ingredients-and-materials" className="inline-flex items-center gap-2 rounded-xl bg-cream px-4 py-2 text-sm font-semibold text-dark-teal">Browse ingredients &amp; materials <ArrowUpRight className="h-4 w-4" /></a>
          </div>
          <div className="hidden gap-1 p-2 md:grid md:grid-cols-2">
            {heroPhotos.map(({ slug, photo }) => photo && (
              <Link key={slug} to={`/formulations/${slug}`} title={getFormulation(slug)?.name}>
                <img src={photo.url} alt={photo.title} className="h-28 w-full rounded-lg object-cover" />
              </Link>
            ))}
            <p className="col-span-2 text-right text-[11px] text-cream/85">Select an image to open its formulation</p>
          </div>
        </div>
      </div>
      <FilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search formulations, ingredients, or Sanskrit names…"
        categories={forms} selectedCategory={form} onCategoryChange={setForm} totalCount={results.length}
        selectFilters={[{ key: 'context', label: 'Historical context', options: focuses, value: focus, onChange: setFocus }]}
        onClearAll={() => { setSearch(''); setForm(''); setFocus(''); }} />
      {results.length ? <section aria-label="Formulations" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {results.map((entry) => {
          const photo = coverPhoto(entry.slug);
          return <Link to={`/formulations/${entry.slug}`} key={entry.slug} className="group overflow-hidden rounded-2xl border border-gold/40 bg-cream-light hover:border-saffron">
          {photo && <div className="relative aspect-[16/9] bg-cream-dark">
            <img src={photo.url} alt={photo.title} loading="lazy" className="h-full w-full object-cover" />
            <span className="absolute bottom-2 right-2 rounded-md bg-cream-light px-2 py-1 text-[11px] text-dark-teal">Ingredient or carrier</span>
          </div>}
          <div className="space-y-2 p-4">
            <Badge variant="saffron">{entry.form}</Badge>
            <p className="sanskrit text-sm text-saffron-700">{entry.sanskrit}</p>
            <h2 className="flex items-center justify-between gap-2 text-lg font-semibold text-dark-teal">{entry.name}<ArrowUpRight className="h-4 w-4 shrink-0 group-hover:text-saffron-700" /></h2>
            <p className="text-sm text-warm-brown">{entry.summary}</p>
          </div>
        </Link>;
        })}
      </section> : <EmptyState title="No matching formulations" description="Try a different form, ingredient, or context." />}
      <IngredientGallery entries={formulations} />
    </div>
  );
}

export function FormulationDetailPage() {
  const { slug = '' } = useParams();
  useEffect(() => { window.scrollTo(0, 0); }, [slug]);
  const item = getFormulation(slug);
  const back = <Link to="/formulations" className={action}><ArrowLeft className="h-4 w-4" />All formulations</Link>;
  if (!item) return <EmptyState title="Formulation not found" description="Choose an entry from the formulation library." action={back} />;
  const photo = coverPhoto(item.slug);
  const related = [...item.procedures.map(([name, id]) => ({ name, href: `/procedures/${id}`, type: 'Procedure' })),
    ...item.diseases.map(([name, id]) => ({ name, href: `/diseases/${id}`, type: 'Historical condition context' }))];

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow={item.form} sanskritTitle={item.sanskrit} title={item.name} subtitle={item.summary} action={back} />
      <div className="grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-5">
          <section className={panel}>
            <h2 className="text-xl font-semibold text-dark-teal">Ingredients &amp; identities</h2>
            <p className="text-sm text-warm-brown">Key substances documented for this entry. Named classical versions can differ.</p>
            <dl className="divide-y divide-gold/25">
              {item.ingredients.map(([name, identity, key]) => <div key={name} className="grid gap-1 py-3 text-sm sm:grid-cols-[9rem_1fr]">
                <dt className="font-semibold text-dark-teal">{key ? <Link to={`/plants/${key}`} className="underline underline-offset-2">{name}</Link> : name}</dt>
                <dd className="text-warm-brown">{identity}</dd>
              </div>)}
            </dl>
          </section>
          <section className={panel}>
            <h2 className="text-xl font-semibold text-dark-teal">Classical &amp; pharmaceutical profile</h2>
            <dl className="grid gap-3 sm:grid-cols-2">
              {([['Preparation principles', item.principles], ['Traditional properties', item.properties], ['Ayurvedic indications', item.indications],
                ['Pharmaceutical characteristics', item.characteristics], ['Historical development', item.history]]).map(([label, value]) =>
                <div key={label} className="rounded-xl border border-gold/25 bg-cream p-3"><dt className="text-sm font-semibold text-dark-teal">{label}</dt><dd className="mt-1 text-sm text-warm-brown">{value}</dd></div>)}
            </dl>
            <div className="space-y-1">
              <h3 className="font-semibold text-dark-teal">Classical sources &amp; formulation records</h3>
              {item.classical.map(({ label, url }) => <a key={url} className="block text-sm text-dark-teal underline" href={url} target="_blank" rel="noreferrer">{label}</a>)}
            </div>
          </section>
          <section className={panel}>
            <h2 className="text-xl font-semibold text-dark-teal">Modern research &amp; safety</h2>
            <p className="text-sm leading-relaxed text-warm-brown">{item.research}</p>
            <p className="rounded-xl border border-gold/35 bg-cream p-3 text-sm text-warm-brown"><strong className="text-dark-teal">Safety. </strong>{item.safety}</p>
            {item.studies?.map(({ url, label }) => <a key={url} className="block text-sm text-dark-teal underline" href={url} target="_blank" rel="noreferrer">{label}</a>)}
          </section>
          {related.length > 0 && <section className={panel}>
            <h2 className="text-xl font-semibold text-dark-teal">Related procedures &amp; conditions</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {related.map(({ name, href, type }) => <Link key={href} to={href} className="rounded-xl border border-gold/35 bg-cream p-3 hover:border-saffron">
                <span className="block text-xs text-warm-brown">{type}</span>
                <span className="text-sm font-semibold text-dark-teal">{name}</span>
              </Link>)}
            </div>
          </section>}
        </div>
        <aside className="space-y-4">
          <FormulationBodyMap key={item.slug} site={item.site} note={item.siteNote} />
          {photo && <DravyaPhotoCard key={photo.id} photo={photo} to={ingredientPath(coverIngredients[item.slug])} />}
        </aside>
      </div>
      <IngredientGallery key={item.slug} entries={[item]} />
    </div>
  );
}

export function FormulationIngredientPage() {
  const { ingredient = '' } = useParams();
  useEffect(() => { window.scrollTo(0, 0); }, [ingredient]);
  const profile = getDravya(ingredient);
  const entries = formulations.flatMap((item) => {
    const ingredients = item.ingredients.filter((entry) => ingredientId(entry) === ingredient);
    return ingredients.length ? [{ item, ingredients }] : [];
  });
  const first = entries[0]?.ingredients[0];
  const back = <Link to="/formulations#ingredients-and-materials" className={action}><ArrowLeft className="h-4 w-4" />Ingredients &amp; Materials</Link>;
  if (!first) return <EmptyState title="Ingredient not found" description="Choose an ingredient from the formulation library." action={back} />;
  return (
    <div className="space-y-6">
      <SectionHeader title={profile?.name ?? first[0]} subtitle={profile?.taxon ?? profile?.english ?? first[3] ?? first[1]} action={back} />
      {profile && <section className={panel}>
        <h2 className="text-xl font-semibold text-dark-teal">Identification</h2>
        <p className="text-warm-brown">{profile.identification}</p>
        <Link to={`/plants/${profile.slug}`} className={action}>Open Dravya profile <ArrowUpRight className="h-4 w-4" /></Link>
      </section>}
      <section className={panel}>
        <h2 className="text-xl font-semibold text-dark-teal">Formulations using this ingredient</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {entries.map(({ item, ingredients }) => <Link key={item.slug} to={`/formulations/${item.slug}`} className="space-y-2 rounded-xl border border-gold/35 bg-cream p-4 hover:border-saffron">
            <Badge variant="saffron">{item.form}</Badge>
            <h3 className="font-semibold text-dark-teal">{item.name}</h3>
            {ingredients.map(([name, identity]) => <p key={name} className="text-sm text-warm-brown"><strong>{name}</strong> {'·'} {identity}</p>)}
          </Link>)}
        </div>
      </section>
    </div>
  );
}
