import entries from './instrument_plates.json';

export type InstrumentPlate = (typeof entries)[number];
export const instrumentPlates = entries;

const byName = new Map(entries.map((entry) => [entry.name.toLowerCase(), entry]));
const bySlug = new Map(entries.map((entry) => [entry.slug, entry]));

export function getInstrumentPlate(slug: string) {
  return bySlug.get(slug);
}

export function findInstrumentPlateByName(name: string) {
  return byName.get(name.toLowerCase());
}
