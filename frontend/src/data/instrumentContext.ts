import type { InstrumentPlate } from './instrumentPlates';

const sutrasthana = 'https://en.wikisource.org/wiki/Sushruta_Samhita,_Volume_1/Chapter_';
const treatment = 'https://www.vedicsamhita.in/ayurveda/susruta/4/';

export const procedureTopics = {
  cut: { id: '1', slug: 'chedana', name: 'Chedana Karma', sanskrit_name: 'Excision' },
  open: { id: '2', slug: 'bhedana', name: 'Bhedana Karma', sanskrit_name: 'Incision' },
  scrape: { id: '3', slug: 'lekhana', name: 'Lekhana Karma', sanskrit_name: 'Scraping' },
  puncture: { id: '4', slug: 'vedhana', name: 'Vedhana Karma', sanskrit_name: 'Puncturing' },
  probe: { id: '5', slug: 'eshana', name: 'Eshana Karma', sanskrit_name: 'Probing' },
  extract: { id: '6', slug: 'aharana', name: 'Aharana Karma', sanskrit_name: 'Extraction' },
  drain: { id: '7', slug: 'visravana', name: 'Visravana Karma', sanskrit_name: 'Drainage' },
  suture: { id: '8', slug: 'sivana', name: 'Sivana Karma', sanskrit_name: 'Suturing' },
  cautery: { id: '10', slug: 'agnikarma', name: 'Agnikarma', sanskrit_name: 'Thermal cautery' },
} as const;

type ProcedureKey = keyof typeof procedureTopics;
const shastraUses: Record<number, readonly ProcedureKey[]> = {
  1: ['cut', 'open'], 2: ['drain'], 3: ['puncture'], 4: ['extract'], 5: ['extract'],
  6: ['probe'], 7: ['open', 'scrape'], 8: ['drain'], 9: ['puncture'], 10: ['drain'],
  11: ['open', 'scrape'], 12: ['cut', 'open'], 13: ['cut', 'open'], 14: ['drain'],
  15: ['drain', 'puncture', 'suture'], 16: ['drain'], 17: ['cut', 'open'],
  18: ['puncture'], 19: ['puncture'], 20: ['cut', 'open'],
};

const extractionYantras = new Set([3, 5, 9, 10, 13, 14, 18, 19, 22, 23, 24, 26]);

const conditions = {
  haemorrhoids: { id: '2', slug: 'haemorrhoids', name: 'Haemorrhoids (Arshas)', source: treatment + '6' },
  calculi: { id: '3', slug: 'urinary-calculi', name: 'Urinary Calculi (Ashmari)', source: treatment + '7' },
  abscess: { id: '6', slug: 'abscess', name: 'Abscess (Vidradhi)', source: treatment + '16' },
};

export function getInstrumentContext(plate?: InstrumentPlate) {
  const figure = Number(plate?.figure.split('.')[0]);
  const isShastra = plate?.kind === 'Shastra';
  const isYantra = plate?.kind === 'Yantra';
  const isAgnikarma = plate?.source === 'Ancient Agnikarma Shalakas';
  const keys: readonly ProcedureKey[] = isShastra ? shastraUses[figure] ?? [] :
    isAgnikarma ? ['cautery'] as const :
    isYantra && extractionYantras.has(figure) ? ['extract'] as const : [];
  const condition = isYantra && figure === 2 ? conditions.haemorrhoids :
    isYantra && figure === 3 ? conditions.calculi :
    isShastra && keys.includes('drain') ? conditions.abscess : undefined;

  return {
    procedures: keys.map((key) => procedureTopics[key]),
    condition,
    chapter: isShastra ? 8 : isYantra ? 7 : isAgnikarma ? 12 : undefined,
    source: isShastra ? sutrasthana + '8' : isYantra ? sutrasthana + '7' : isAgnikarma ? sutrasthana + '12' : undefined,
  };
}
