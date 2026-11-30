import type { DravyaSource } from './dravyaCatalog';

export type BodySite = 'skin' | 'perianal' | 'nose';
export type Form = 'Kshara Dravya' | 'Taila' | 'Ghrita' | 'Varti' | 'Lepa' | 'Kvatha' | 'Combination' | 'Sutra';
type Ingredient = [name: string, identity: string, dravyaSlug?: string, photoTaxon?: string];

export interface Formulation {
  slug: string;
  name: string;
  sanskrit: string;
  form: Form;
  summary: string;
  ingredients: Ingredient[];
  principles: string;
  properties: string;
  indications: string;
  characteristics: string;
  history: string;
  research: string;
  safety: string;
  site: BodySite;
  siteNote: string;
  classical: DravyaSource[];
  studies?: DravyaSource[];
  procedures: [name: string, slug: string][];
  diseases: [name: string, slug: string][];
  example?: string;
}

const wounds = { label: 'Sushruta Samhita · Chikitsasthana 1', url: 'https://www.vedicsamhita.in/ayurveda/susruta/4/1?lang=en' };
const alkali = { label: 'Sushruta Samhita · Sutrasthana 11', url: 'https://en.wikisource.org/wiki/Sushruta_Samhita,_Volume_1/Chapter_11' };
const nasal = { label: 'Sushruta Samhita · Sutrasthana 16', url: 'https://en.wikisource.org/wiki/Sushruta_Samhita,_Volume_1/Chapter_16' };
const woundStudy = { label: 'Published comparative fistula study (2022)', url: 'https://pubmed.ncbi.nlm.nih.gov/35813359/' };
const iphs = { label: 'Indian Public Health Standards · Jatyadi Taila/Ghrita', url: 'https://clinicalestablishments.mohfw.gov.in/sites/default/files/2021-12/31.pdf' };
const sesame: Ingredient = ['Tila Taila', 'Sesamum indicum seed oil', 'tila'];
const ghee: Ingredient = ['Ghrita', 'Clarified butter', 'ghrita'];
const honey: Ingredient = ['Madhu', 'Bee-derived honey', 'madhu'];
const triphala: Ingredient[] = [
  ['Amalaki', 'Phyllanthus emblica fruit', 'amalaki'], ['Haritaki', 'Terminalia chebula fruit', 'haritaki'], ['Bibhitaki', 'Terminalia bellirica fruit', 'bibhitaki'],
];
const ulcer: [string, string][] = [['Chronic non-healing ulcer', '4']];
const fistula: [string, string][] = [['Fistula-in-ano', '1']];
const postop: [string, string][] = [['Paschatkarma', 'paschatkarma']];

export const formulations: Formulation[] = [
  {
    slug: 'jatyaadi-taila', name: 'Jatyadi Taila', sanskrit: 'जात्यादि तैल', form: 'Taila',
    summary: 'A classical medicated oil catalogued for wound care.',
    ingredients: [['Jati', 'Jasminum officinale leaf in the referenced Formulary record', 'jati'], ['Nimba', 'Azadirachta indica leaf', 'nimba'], ['Yashtimadhu', 'Glycyrrhiza glabra root', 'yashtimadhu'], sesame],
    principles: 'A medicated oil uses a lipid vehicle to carry ingredients selected in the named textual version.',
    properties: 'Traditional Vrana Shodhana and Vrana Ropana associations.',
    indications: 'Historical dressing context for Vrana, including difficult-to-heal wounds.',
    characteristics: 'Oil-based preparation. The exact botanical list and proportions depend on the cited version.',
    history: 'Jatyadi Taila appears in multiple later classical collections and remains listed in Indian public-health standards.',
    research: 'The cited comparative fistula study used Jatyadi Taila alongside other interventions. It does not isolate the oil’s effect.',
    safety: 'Formulations vary. Sesame allergy and sensitivities to individual ingredients matter. Historical uses do not establish safety for a particular wound.',
    site: 'skin', siteNote: 'External wound surface. The forearm marker illustrates skin access; the historical wound categories were not restricted to the arm.',
    classical: [wounds, iphs, { label: 'IMPPAT · Formulary entry and expanded botanical list', url: 'https://cb.imsc.res.in/imppat/afiformulationdetails/J%C4%81ty%C4%81di%20taila' }], studies: [woundStudy], procedures: postop, diseases: ulcer,
  },
  {
    slug: 'jatyaadi-ghrita', name: 'Jatyadi Ghrita', sanskrit: 'जात्यादि घृत', form: 'Ghrita',
    summary: 'A ghee-based Jatyadi preparation in the wound-care tradition.',
    ingredients: [['Jati', 'Jasmine. Botanical identity varies by source.', 'jati'], ghee],
    principles: 'A medicated ghrita uses a clarified-butter vehicle. Match the ingredient list to the cited edition or standard.',
    properties: 'Traditional Vrana Ropana context.',
    indications: 'Historical wound dressing and healing context.',
    characteristics: 'Semisolid fat-based preparation at cooler temperatures. The oil and ghrita versions have separate identities.',
    history: 'Both dosage forms appear in Indian public-health standards.',
    research: 'This profile has no verified clinical study isolating Jatyadi Ghrita for wound outcomes.',
    safety: 'Assess the specific product and ingredients for sensitivity. This historical entry does not establish suitability for an open wound.',
    site: 'skin', siteNote: 'External skin or wound surface, shown on the forearm as an example.',
    classical: [wounds, iphs], procedures: postop, diseases: ulcer,
  },
  {
    slug: 'apamarga-kshara', name: 'Apamarga Kshara', sanskrit: 'अपामार्ग क्षार', form: 'Kshara Dravya',
    summary: 'An alkaline preparation associated with Apamarga and Kshara Karma.',
    ingredients: [['Apamarga', 'Achyranthes aspera · plant source of the alkali', 'apamarga']],
    principles: 'Classical Kshara is an alkaline fraction derived from plant material. Processing changes the material’s properties.',
    properties: 'Traditionally described in the context of Ksharana and Lekhana.',
    indications: 'Historical alkali therapy in selected Shalya Tantra contexts.',
    characteristics: 'Caustic alkaline preparation. The unprocessed herb has a different identity and risk profile.',
    history: 'Sushruta describes Kshara as a therapeutic class. Apamarga is also used in standardized coated-thread preparations.',
    research: 'The linked clinical trial studied Apamarga Ksharasutra, a composite thread intervention.',
    safety: 'Caustic. Contact can injure tissue. Strength and clinical use require trained supervision.',
    site: 'skin', siteNote: 'Illustrative external application site for the topical context of Kshara Karma. Site varies with the documented indication.',
    classical: [alkali], studies: [{ label: 'Apamarga Ksharasutra comparative trial', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7685256/' }],
    procedures: [['Kshara Karma', 'kshara']], diseases: [],
  },
  {
    slug: 'apamarga-ksharasutra', name: 'Apamarga Ksharasutra', sanskrit: 'अपामार्ग क्षारसूत्र', form: 'Sutra',
    summary: 'A coated therapeutic thread in the Bhagandara procedure tradition.',
    ingredients: [['Sutra', 'Thread carrier'], ['Apamarga Kshara', 'Achyranthes aspera-derived alkali', 'apamarga'], ['Snuhi', 'Euphorbia neriifolia latex', 'snuhi'], ['Haridra', 'Curcuma longa rhizome', 'haridra']],
    principles: 'A thread carrier bears a standardized composite coating. Quality depends on the prescribed pharmacopoeial material and controls.',
    properties: 'Traditional Ksharana and Shodhana associations.',
    indications: 'The profile maps the historical and modern studied Bhagandara (anal fistula) context.',
    characteristics: 'Coated thread with a caustic component and an irritant latex constituent.',
    history: 'Modern standardized Ksharasutra integrates the older Kshara and Sutra traditions with documented product specifications.',
    research: 'Published evidence is specific to the condition, thread formulation, and comparison. The accompanying fissure trial and fistula study address different populations.',
    safety: 'An invasive clinician-administered intervention. Caustic components, latex irritation, wound complications and pain require professional assessment.',
    site: 'perianal', siteNote: 'The perianal field represents the area around the anal opening. The diagram omits internal tracts and placement.',
    classical: [alkali], studies: [woundStudy, { label: 'Apamarga Ksharasutra study in chronic fissure', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7685256/' }],
    procedures: [['Kshara Karma', 'kshara']], diseases: fistula,
  },
  {
    slug: 'vrana-varti', name: 'Vrana Varti', sanskrit: 'व्रण वर्ति', form: 'Varti',
    summary: 'A historical wound wick or lint-plug dosage form.',
    ingredients: [['Varti carrier', 'Lint or wick described in the translation'], ['Kalka', 'Medicinal paste; composition depends on the named passage']],
    principles: 'A wick or plug serves as a carrier for a compatible medicinal preparation.',
    properties: 'Sushruta groups Varti among the measures for wound cleansing and healing.',
    indications: 'Historical wound-care context. Varti names a dosage form rather than one fixed formula.',
    characteristics: 'Fibrous carrier with a preparation applied to it.',
    history: 'Chikitsasthana 1 describes Varti in the sixty measures of wound treatment.',
    research: 'The source describes a classical technique. No product-specific clinical study is established here.',
    safety: 'Packing or probing a wound requires clinical assessment. The illustration gives no instructions for insertion.',
    site: 'skin', siteNote: 'The marker shows the external wound field associated with the dosage form.',
    classical: [wounds], procedures: postop, diseases: [],
  },
  {
    slug: 'tila-kalka', name: 'Tila Kalka', sanskrit: 'तिल कल्क', form: 'Lepa',
    summary: 'Sesame paste in the classical topical wound-care tradition.',
    ingredients: [['Tila', 'Sesamum indicum seed', 'tila'], honey],
    principles: 'Kalka is a paste form. The associated lepa context specifies external application in a historical text.',
    properties: 'The sesame-and-honey example is described in a Vrana Ropana context. Nearby verses discuss different additives for Shodhana and Ropana.',
    indications: 'Selected historical wound descriptions.',
    characteristics: 'Particulate paste. Composition and consistency depend on the selected passage.',
    history: 'Kalka is among the dosage forms described in Sushruta’s discussion of wounds.',
    research: 'No clinical effect for this specific preparation is established in the profile.',
    safety: 'Sesame is a recognized allergen. A plant paste’s microbiological quality and wound suitability cannot be inferred from the historical description.',
    site: 'skin', siteNote: 'The arm marker represents a possible external skin surface, without implying a fixed body location.',
    classical: [wounds], studies: [{ label: 'FDA · Sesame allergy information', url: 'https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/food-allergies' }],
    procedures: postop, diseases: [],
  },
  {
    slug: 'panchavalkala-kvatha', name: 'Panchavalkala Kvatha', sanskrit: 'पञ्चवल्कल क्वाथ', form: 'Kvatha',
    summary: 'A decoction of five barks found in traditional cleansing practice.',
    ingredients: [['Nyagrodha', 'Ficus benghalensis bark', undefined, 'Ficus benghalensis'], ['Udumbara', 'Ficus racemosa bark', undefined, 'Ficus racemosa'], ['Ashvattha', 'Ficus religiosa bark', undefined, 'Ficus religiosa'], ['Plaksha', 'Ficus virens bark in the cited account', undefined, 'Ficus virens'], ['Parisha', 'Thespesia populnea bark in the cited account', undefined, 'Thespesia populnea']],
    principles: 'A water-based decoction is prepared from authenticated barks. Botanical assignment varies in some traditions.',
    properties: 'Traditional astringent and Vrana Shodhana context.',
    indications: 'Historical wound washing and adjunct care.',
    characteristics: 'Water-based, bark-derived liquid preparation.',
    history: 'The five-bark combination appears in later wound-care practice. Sushruta provides the broader classical wound-wash framework.',
    research: 'The cited comparative study incorporated Panchavalkala Kvatha in multicomponent care.',
    safety: 'Species substitution and product quality affect interpretation. The entry does not establish a sterile wound irrigant.',
    site: 'skin', siteNote: 'External wound surface, represented on the forearm.',
    classical: [wounds, { label: 'Published Panchavalkala botanical identities', url: 'https://jaims.in/jaims/article/download/3015/4532' }],
    studies: [woundStudy], procedures: postop, diseases: ulcer,
  },
  {
    slug: 'triphala-kvatha', name: 'Triphala Kvatha', sanskrit: 'त्रिफला क्वाथ', form: 'Kvatha',
    summary: 'A decoction form of the classical three-fruit combination.',
    ingredients: triphala,
    principles: 'Kvatha uses an aqueous extraction of the specified fruits. It is a separate dosage form from tablets or resin combinations.',
    properties: 'Traditional wound-wash context in the project’s Dravya catalog.',
    indications: 'Historical Vrana Prakshalana (wound cleansing) context.',
    characteristics: 'Water-based fruit decoction with polyphenolic constituents.',
    history: 'Triphala gives the combination its name and occurs in several dosage forms.',
    research: 'The cited review mainly surveys gastrointestinal research. It does not establish surgical wound benefit.',
    safety: 'The identity of the fruits and the intended route matter. A traditional decoction is not presumed sterile.',
    site: 'skin', siteNote: 'External site shown for the wound-wash context. The same botanical combination also appears in other preparation forms.',
    classical: [wounds], studies: [{ label: 'Research review · Triphala', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6052535/' }],
    procedures: postop, diseases: [],
  },
  {
    slug: 'triphala-guggulu', name: 'Triphala Guggulu', sanskrit: 'त्रिफला गुग्गुलु', form: 'Combination',
    summary: 'A resin-based combination of Triphala fruits, Pippali and Guggulu.',
    ingredients: [...triphala, ['Pippali', 'Piper longum fruit', undefined, 'Piper longum'], ['Guggulu', 'Commiphora wightii oleo-gum-resin', 'guggulu']],
    principles: 'Classical multi-ingredient combination in which Guggulu is a medicinal resin and part of the dosage form.',
    properties: 'Traditional adjunct in the Bhagandara and swelling contexts.',
    indications: 'The linked clinical study evaluated it as an oral adjunct during Bhagandara management.',
    characteristics: 'Solid or semisolid resin-based preparation, depending on the product.',
    history: 'Documented in the Ayurvedic Formulary-based IMPPAT entry.',
    research: 'The comparative study used Triphala Guggulu alongside a thread procedure. Its independent effect was not determined.',
    safety: 'Oral preparation. Relevant factors include concurrent medicines, formulation quality, and individual sensitivity.',
    site: 'perianal', siteNote: 'The marker identifies the condition discussed in the adjunct study. Administration in that study was oral.',
    classical: [{ label: 'IMPPAT · Ayurvedic Formulary record', url: 'https://cb.imsc.res.in/imppat/afiformulationdetails/Triphal%C4%81%20guggulu' }],
    studies: [woundStudy], procedures: [], diseases: fistula,
  },
  {
    slug: 'nasa-sandhana-dressing', name: 'Nasa Sandhana Dressing', sanskrit: 'नासा सन्धान', form: 'Combination',
    summary: 'The dressing materials described in the classical nasal reconstruction account.',
    ingredients: [['Yashtimadhu', 'Glycyrrhiza glabra root', 'yashtimadhu'], ['Patanga', 'Biancaea sappan heartwood', 'patanga'], ['Rasanjana', 'Classical extract or mineral identity varies among sources', 'daruharidra'], sesame],
    principles: 'The historical text describes powders and an oil dressing as components of the reconstruction account.',
    properties: 'Historical protective dressing and wound-care context.',
    indications: 'Nasa Sandhana aftercare in the classical narrative.',
    characteristics: 'A group of dressing materials rather than a standardized named commercial formulation.',
    history: 'Recorded in Sutrasthana 16 alongside the classical account of nasal reconstruction.',
    research: 'Historical documentation. This profile does not present a modern comparison trial for the dressing.',
    safety: 'Historical tissue care cannot be assumed suitable for current postoperative use. Botanical and extract identities require verification.',
    site: 'nose', siteNote: 'The nose is highlighted as the reconstruction site. The map does not depict the donor site or a surgical method.',
    classical: [nasal], procedures: [['Nasa Sandhana', 'nasa-sandhana']], diseases: [],
  },
  {
    slug: 'madhu-ghrita', name: 'Madhu–Ghrita', sanskrit: 'मधु घृत', form: 'Combination',
    summary: 'Honey and clarified butter as historical wound-care substances.',
    ingredients: [honey, ghee],
    principles: 'Classical passages bring honey and ghee into wound-care preparations as distinct ingredients.',
    properties: 'Documented in the broader traditional wound-care framework.',
    indications: 'Historical wound dressing context.',
    characteristics: 'A sugar-rich bee product and a fat-based dairy preparation, with different physical properties.',
    history: 'Sushruta’s wound chapters provide the textual context for this combination.',
    research: 'Cochrane reviewed honey preparations for selected wound types. Its findings do not establish efficacy for the historical honey-and-ghee combination.',
    safety: 'The historical ingredients and medical-grade products differ in quality controls. Food products are not presumed suitable for open wounds.',
    site: 'skin', siteNote: 'Generic external wound field.',
    classical: [wounds], studies: [{ label: 'Cochrane · Honey as a topical treatment for wounds', url: 'https://pubmed.ncbi.nlm.nih.gov/25742878/' }],
    procedures: postop, diseases: [],
  },
];

export const getFormulation = (slug: string) => formulations.find((entry) => entry.slug === slug);
