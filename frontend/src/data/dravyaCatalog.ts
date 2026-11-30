import rawProfiles from './dravya_profiles.json';

export interface DravyaSource { label: string; url: string }

export interface DravyaPhoto {
  id: string;
  url: string;
  title: string;
  source: string;
  credit: string;
  license: string;
  coordinates?: [number, number];
  place?: string;
}

export interface DravyaProfile {
  slug: string;
  name: string;
  english: string;
  kind: string;
  taxon?: string;
  family?: string;
  hindi?: string;
  kannada?: string;
  synonyms?: string;
  otherNames?: Record<string, string>;
  identification: string;
  parts?: Record<string, string>;
  habitat?: string;
  cultivation?: string;
  distribution?: string;
  regions?: [label: string, longitude: number, latitude: number][];
  properties?: Record<string, string>;
  karma?: string;
  uses: string;
  formulations?: string[];
  related?: [label: string, slug: string][];
  components?: string[];
  classical?: DravyaSource[];
  science?: DravyaSource[];
  botanicalSource?: string;
  chemistry?: string;
  pharmacology?: string;
  clinical?: string;
  safety?: string;
  toxicity?: string;
  adverse?: string;
  contraindications?: string;
  interactions?: string;
  photos?: DravyaPhoto[];
}

export const dravyas = rawProfiles as DravyaProfile[];
export const plantDravyas = dravyas.filter((item) => item.taxon);
export const getDravya = (slug: string) => dravyas.find((item) => item.slug === slug);

export function dravyaSearchText(item: DravyaProfile) {
  return [item.name, item.english, item.taxon, item.family, item.hindi, item.kannada, item.synonyms,
    item.karma, item.uses, ...Object.values(item.otherNames ?? {}), ...(item.formulations ?? [])]
    .filter(Boolean).join(' ').toLocaleLowerCase();
}
