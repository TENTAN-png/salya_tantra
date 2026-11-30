export interface InstrumentMechanism {
  kind: 'grip' | 'shear' | 'spring' | 'spread';
  jawLength: number;
  handleLength: number;
  jawStyle: 'wolf' | 'beak' | 'toothed' | 'rounded' | 'pointed' | 'curved' | 'straight' | 'loop' | 'offset';
  handleStyle: 'straight' | 'curved' | 'ring';
}

const grip = (jawStyle: InstrumentMechanism['jawStyle'], handleStyle: InstrumentMechanism['handleStyle'] = 'straight', jawLength = 0.67): InstrumentMechanism =>
  ({ kind: 'grip', jawStyle, handleStyle, jawLength, handleLength: 1.26 });

const shear = (jawStyle: InstrumentMechanism['jawStyle'], handleStyle: InstrumentMechanism['handleStyle'] = 'ring'): InstrumentMechanism =>
  ({ kind: 'shear', jawStyle, handleStyle, jawLength: 0.92, handleLength: 1.08 });

const spring = (jawStyle: InstrumentMechanism['jawStyle']): InstrumentMechanism =>
  ({ kind: 'spring', jawStyle, handleStyle: 'straight', jawLength: 0.58, handleLength: 1.4 });

const mechanisms: Record<string, InstrumentMechanism> = {
  'vrikamukha-yantra': grip('wolf', 'straight', 0.69),
  'bhringamukha-yantra': grip('beak', 'curved'),
  'kakamukha-yantra': grip('beak', 'curved', 0.78),
  'kankamukha-yantra': grip('curved', 'straight', 0.82),
  'rikshamukha-yantra': grip('rounded', 'straight', 0.81),
  'sandamsha-yantra': grip('pointed', 'curved'),
  'simhamukha-yantra': grip('toothed', 'curved', 0.79),
  'shvanamukha-yantra': grip('rounded', 'straight', 0.76),
  'tarakshumukha-yantra': grip('curved', 'straight', 0.82),
  'vyaghramukha-yantra': grip('rounded', 'curved'),
  'ashmaryaharana-yantra': grip('curved', 'ring', 1.1),
  'antarmukha-kartarika': shear('straight'),
  'antarmukha-kartarika-form-2': shear('pointed'),
  'antarmukha-kartarika-form-3': shear('curved'),
  'antarmukha-kartarika-form-4': shear('rounded', 'curved'),
  'antarmukha-kartarika-form-5': shear('pointed', 'curved'),
  'engraved-plate-i-c-straight-ring-handled-shears': shear('straight'),
  'engraved-plate-i-d-curved-ring-handled-shears': shear('curved'),
  'display-case-loop-jaw-forceps': grip('loop', 'curved'),
  'display-case-short-bent-jaw-forceps': grip('offset', 'curved', 0.55),
  'display-case-long-bent-jaw-forceps': grip('offset', 'curved', 0.82),
  'display-case-pointed-jaw-forceps': grip('pointed', 'curved'),
  'display-case-broad-rounded-jaw-forceps': grip('rounded', 'curved'),
  'display-case-profile-jaw-forceps': grip('wolf'),
  'display-case-curved-beak-forceps': grip('curved', 'curved'),
  'display-case-hook-beak-forceps': grip('beak'),
  'muchuti-yantra': spring('pointed'),
  'yugmashanku-yantra': spring('rounded'),
  'metal-instrument-set-long-straight-tongs': spring('straight'),
  'metal-instrument-set-bent-tip-tongs': spring('offset'),
  'metal-instrument-set-wide-offset-jaw-tool': spring('offset'),
  'yonyavekshana-yantra': { kind: 'spread', jawStyle: 'curved', handleStyle: 'curved', jawLength: 1.05, handleLength: 1.02 },
};

export function getInstrumentMechanism(slug: string) {
  return mechanisms[slug];
}

export const mechanismDescriptions: Record<InstrumentMechanism['kind'], string> = {
  grip: 'Two crossed arms turn on one pin. Bringing the handles together closes the opposing jaws.',
  shear: 'The handles turn two blades on a shared pin. The blades pass beside one another as the handles close.',
  spring: 'The arms are joined at the rear and flex inward when pressed. Releasing pressure lets the jaws separate.',
  spread: 'The two tips separate as the handles are brought together. This reconstruction uses the pivot shown in the plate.',
};
