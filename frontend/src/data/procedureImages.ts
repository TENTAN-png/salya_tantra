import type { ProcedureImage, SurgicalProcedure } from '../types';
import rawCatalog from './procedure_images.json';

interface CatalogImage {
  title: string;
  local_url?: string;
  remote_url?: string;
  source_page?: string;
  license?: string;
  credit?: string;
}

const catalog: Record<string, CatalogImage[]> = rawCatalog;

const sectionNames: Record<string, string> = {
  operation: 'Surgical engravings',
  bandhana: 'Dressings and bandages',
  kshara: 'Botanical materials',
  otoplasty: 'External ear anatomy',
};

function getProcedureKey(procedure: SurgicalProcedure): string {
  const name = procedure.name.toLowerCase();
  if (name.includes('karna sandhana')) return 'otoplasty';
  if (name.includes('nasa sandhana')) return 'rhinoplasty';
  if (name.startsWith('purva')) return 'preparation';
  if (name.startsWith('pradhana')) return 'operation';
  if (name.startsWith('paschat')) return 'bandhana';

  return procedure.procedure_3d_type ??
    Object.keys(catalog).map((bucket) => bucket.slice(5)).find((term) => name.startsWith(term)) ??
    '';
}

function toPlate(image: CatalogImage, bucket: string): ProcedureImage | undefined {
  const url = image.local_url || image.remote_url;
  if (!url) return undefined;

  return {
    url,
    title: image.title.replace(/\.(?:jpe?g|png|djvu)$/i, '').replaceAll('_', ' '),
    source_page: image.source_page,
    license: image.license,
    credit: image.credit ?? (image.title.includes('Wellcome') ? 'Wellcome Collection' : undefined),
    category: sectionNames[bucket] ?? 'Procedure and instruments',
  };
}

export function getProcedureImage(procedure: SurgicalProcedure): ProcedureImage | undefined {
  return getProcedureArchive(getProcedureKey(procedure));
}

export function getProcedureArchive(key: string): ProcedureImage | undefined {
  const image = catalog[`proc_${key}`]?.[0];
  return image ? toPlate(image, key) : undefined;
}

export function getRhinoplastyImages(): ProcedureImage[] {
  return (catalog.proc_rhinoplasty ?? []).flatMap((image) => toPlate(image, 'rhinoplasty') ?? []);
}
