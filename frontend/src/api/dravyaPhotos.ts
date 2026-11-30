import { useQueries, useQuery } from '@tanstack/react-query';
import { plantDravyas, type DravyaPhoto, type DravyaProfile } from '../data/dravyaCatalog';

interface Observation {
  id: number;
  taxon: { name: string };
  photos: { id: number; url: string; attribution: string; license_code: string }[];
  geojson?: { coordinates: [number, number] };
  place_guess?: string;
  obscured?: boolean;
}

const licenses: Record<string, string> = {
  cc0: 'CC0',
  'cc-by': 'CC BY',
  'cc-by-sa': 'CC BY-SA',
};
const indiaPlaceId = '6681';

async function fetchPlantPhotos(taxon: string, india: boolean, signal: AbortSignal): Promise<DravyaPhoto[]> {
  const params = new URLSearchParams({
    taxon_name: taxon,
    quality_grade: 'research',
    photos: 'true',
    photo_license: Object.keys(licenses).join(','),
    per_page: india ? '45' : '32',
    order_by: 'votes',
  });
  if (india) params.set('place_id', indiaPlaceId);
  const response = await fetch(`https://api.inaturalist.org/v1/observations?${params}`, { signal });
  if (!response.ok) throw new Error('iNaturalist photo catalogue is temporarily unavailable');
  const { results } = await response.json() as { results: Observation[] };
  const images = new Map<string, DravyaPhoto>();

  for (const observation of results) {
    if (observation.taxon?.name.toLowerCase() !== taxon.toLowerCase()) continue;
    const photo = observation.photos.find((item) => licenses[item.license_code] && item.url);
    if (!photo) continue;
    const id = `inat-${photo.id}`;
    images.set(id, {
      id,
      url: photo.url.replace(/^http:/, 'https:').replace(/\/square(?=\.)/, '/medium'),
      title: `${taxon} · field observation`,
      credit: photo.attribution,
      license: licenses[photo.license_code],
      source: `https://www.inaturalist.org/observations/${observation.id}`,
      coordinates: india && !observation.obscured ? observation.geojson?.coordinates : undefined,
      place: india ? observation.place_guess : undefined,
    });
  }

  return [...images.values()];
}

function photoQuery(taxon: string, india = false) {
  return {
    queryKey: ['dravya-observation-photos', taxon, india],
    queryFn: ({ signal }: { signal: AbortSignal }) => fetchPlantPhotos(taxon, india, signal),
    enabled: Boolean(taxon),
    staleTime: 30 * 60 * 1000,
    retry: 1,
  };
}

export function useDravyaPhotos(item?: DravyaProfile, india = false) {
  return useQuery(photoQuery(item?.taxon ?? '', india));
}

export function useDravyaPhotoLibrary(slugs?: ReadonlySet<string>) {
  return useQueries({
    queries: plantDravyas.map((item) => ({
      ...photoQuery(item.taxon ?? ''),
      enabled: Boolean(item.taxon) && (!slugs || slugs.has(item.slug)),
    })),
  });
}

export function useTaxonPhotoLibrary(taxa: readonly string[]) {
  return useQueries({ queries: taxa.map((taxon) => photoQuery(taxon)) });
}
