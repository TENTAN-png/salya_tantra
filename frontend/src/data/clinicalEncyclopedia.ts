import type { Disease, ProcedureImage, SurgicalProcedure } from '../types';
import plates from './clinicalImages.json';

export const images: Record<string, ProcedureImage> = plates;
export const sutra = (chapter: number) => 'https://en.wikisource.org/wiki/Sushruta_Samhita,_Volume_1/Chapter_' + chapter;
const wounds = 'https://www.vedicsamhita.in/ayurveda/susruta/4/1?lang=en';
const repair = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/4-6-tissue-injury-and-aging';
const trial = 'https://pubmed.ncbi.nlm.nih.gov/1937599/';
const niddk = 'https://www.niddk.nih.gov/health-information/';
const colorectal = 'https://fascrs.org/Web/Web/Patients/Diseases-and-Conditions/A-Z/Abscess-and-Fistula-Expanded-Information.aspx';
const lumps = 'https://medlineplus.gov/ency/article/003279.htm';
const scan = (page: number) => 'https://en.wikisource.org/wiki/Page:Sushruta_Samhita_Vol_3.djvu/' + page;

type ProcedureStudy = [name: string, sanskrit: string, concept: string, anatomy: string, reference: string, image: string, archive?: string, research?: string];
export const procedureStudies: Record<string, ProcedureStudy> = {
  '1': ['Chedana', '', 'Removal or separation of tissue in the classical classification.', 'A discrete tissue target and its surrounding tissue planes.', sutra(25), 'skin'],
  '2': ['Bhedana', '', 'Opening a cavity or swelling.', 'A collection lies below the surface and has an identifiable boundary.', sutra(25), 'fistula'],
  '3': ['Lekhana', '', 'Scraping or scarification of a surface.', 'The surface and deeper tissue layers provide different anatomical landmarks.', sutra(25), 'skin'],
  '4': ['Vedhana', '', 'Puncturing or making a focal opening.', 'The classical examples include structures bounded by a vessel wall or cavity wall.', sutra(25), 'skin'],
  '5': ['Eshana', '', 'Exploration of an existing channel.', 'A tract can extend beyond its visible opening.', sutra(25), 'fistula'],
  '6': ['Aharana', '', 'Extraction of a discrete object or material.', 'Urinary stones illustrate an object in relation to the cavity containing it.', sutra(25), 'stones'],
  '7': ['Visravana', '', 'Release or evacuation of fluid.', 'Distinguish a collection from its wall and surrounding tissue.', sutra(25), 'fistula'],
  '8': ['Seevana (Sivana)', '', 'Bringing wound edges together by sewing.', 'Approximation of wound edges and biological tissue repair are distinct processes.', sutra(25), 'skin', undefined, repair],
  '9': ['Kshara Karma', '', 'Historical use of alkaline preparations.', 'Tissue contact and depth frame comparisons with modern chemical injury.', sutra(11), 'skin'],
  '10': ['Agnikarma', '', 'Historical thermal cautery.', 'The text distinguishes sites and layers of tissue involvement.', sutra(12), 'skin'],
  '11': ['Jalaukavacharana', '', 'Use of leeches in the classical bloodletting tradition.', 'The contact site and local circulation are distinct landmarks.', sutra(13), 'skin'],
  '12': ['Purvakarma', '', 'Preparatory phase of the three-part framework.', 'Anatomical site and adjacent structures depend on the planned intervention.', sutra(5), ''],
  '13': ['Pradhanakarma', '', 'Principal phase in the three-part framework.', 'The anatomical target varies with the procedure under study.', sutra(5), ''],
  '14': ['Paschatkarma', '', 'Observation and aftercare in the three-part framework.', 'Repair involves both wound margins and underlying tissue.', sutra(5), 'ulcer', undefined, repair],
  '15': ['Nasa Sandhana', '', 'Historical reconstruction of a nasal defect.', 'External nasal soft tissue, structural support, and airway are distinct considerations.', sutra(16), ''],
  '16': ['Karna Sandhana', '', 'Historical repair of the external ear.', 'The lobule and cartilage-bearing parts of the external ear are distinct.', sutra(16), ''],
  raktamokshana: ['Raktamokshana', '\u0930\u0915\u094d\u0924\u092e\u094b\u0915\u094d\u0937\u0923', 'Classical category of bloodletting practices, including leech application.', 'The skin and local vessels provide anatomical context.', sutra(14), 'skin', 'jalauka'],
  ksharasutra: ['Ksharasutra', '\u0915\u094d\u0937\u093e\u0930\u0938\u0942\u0924\u094d\u0930', 'Medicated-thread treatment documented in Ayurvedic clinical literature.', 'An anal fistula can cross tissue planes near the sphincter complex.', wounds, 'fistula', undefined, trial],
  'vrana-management': ['Vrana management', 'Vrana', 'Classical study of traumatic and dosha-associated wounds.', 'Surface loss, deeper involvement and repair are distinct concepts.', wounds, 'ulcer', 'bandhana', repair],
  'shashti-upakrama': ['Shashti Upakrama', 'Shashti Upakrama', 'The sixty therapeutic measures in the opening wound-treatment chapter.', 'The measures address wounds of varying depth and character.', wounds, 'ulcer'],
  'sandhana-karma': ['Sandhana Karma', 'Sandhana', 'Historical joining and reconstruction, including nose and ear repair.', 'External structures combine soft tissue, support and blood supply.', sutra(16), '', 'rhinoplasty'],
  'bandhana-karma': ['Bandhana Karma', 'Bandhana', 'Classical bandaging concepts classified by location and intended support.', 'A dressing and the bandage holding it have distinct roles.', sutra(18), 'skin', 'bandhana'],
  suturing: ['Suturing concepts', 'Seevana', 'Wound-edge approximation and historical suture materials.', 'Separated margins and underlying repair tissue are different study landmarks.', sutra(25), 'skin', 'sivana', repair],
  dressing: ['Dressing concepts', 'Vrana Bandhana', 'Historical materials covering and protecting a wound surface.', 'The dressing forms an interface between the wound and the environment.', sutra(18), 'ulcer', 'bandhana'],
  'wound-management': ['Wound management', 'Vrana Chikitsa', 'Comparison of historical wound categories and modern tissue repair.', 'Depth and surrounding tissue affect how an injury is assessed.', wounds, 'ulcer', 'bandhana', repair],
};

export const additionalProcedures: SurgicalProcedure[] = Object.entries(procedureStudies)
  .filter(([id]) => !/^\d+$/.test(id))
  .map(([id, [name, sanskrit_name, summary]]) => ({
    id, slug: id, name, sanskrit_name, summary, classical_description: summary,
    category: ['raktamokshana', 'ksharasutra'].includes(id) ? 'Anushastra Karma' : 'Surgical & Therapeutic Concepts',
    indications: [], contraindications: [], steps: [], classical_reference: 'Historical sources and clinical context',
    educational_disclaimer: 'Historical and anatomical education only.',
  }));

type DiseaseStudy = [name: string, correlation: string, classical: string, pathology: string, assessment: string, differential: string, source: string, reference: string, gallery: string[], procedures: string[]];
export const diseaseStudies: Record<string, DiseaseStudy> = {
  '1': ['Bhagandara', 'Fistula-in-ano', 'A classical category of suppurating or draining perianal lesions with several subtypes.', 'An anal fistula is a tract between the anal canal and perianal skin. A preceding abscess is common.', 'History and perianal examination characterize the drainage and opening. Imaging is considered in selected complex cases.', 'Abscess and other causes of recurrent drainage.', sutra(25), colorectal, ['fistula'], ['ksharasutra', '5']],
  '2': ['Arsha', 'Haemorrhoids', 'A classical category that includes anorectal growths.', 'Haemorrhoidal cushions may become symptomatic with bleeding, prolapse or thrombosis.', 'History and anorectal examination help characterize symptoms and their source.', 'Anal fissure and other sources of rectal bleeding.', sutra(25), niddk + 'digestive-diseases/hemorrhoids/diagnosis', ['piles', 'fissure'], ['9']],
  '3': ['Ashmari', 'Urinary calculi', 'A classical stone disease category.', 'Urinary calculi may obstruct urine flow depending on their location.', 'History, urine studies and imaging help characterize a stone and its location.', 'Urinary infection and other causes of flank pain.', sutra(25), niddk + 'urologic-diseases/kidney-stones/diagnosis', ['stones', 'urinary'], ['6']],
  '4': ['Dushta Vrana', 'Persistent wound or ulcer', 'A classical category for a wound with adverse local characteristics or course.', 'Persistent wounds can reflect pressure, impaired circulation or other underlying factors.', 'Clinical study considers duration, depth and the local tissue environment.', 'Pressure, vascular and neuropathic ulcers.', wounds, repair, ['ulcer', 'skin'], ['vrana-management', 'dressing']],
  '5': ['Nadi Vrana', 'Draining sinus tract', 'Nadi refers to a channel or tubular passage.', 'A draining sinus may connect a deeper focus to the surface.', 'Clinical assessment considers the opening, discharge and suspected deeper source.', 'Pilonidal disease, fistula and retained foreign material.', sutra(25), colorectal, ['fistula'], ['5']],
  '6': ['Vidradhi', 'Abscess-related concept', 'A classical category that includes deep and suppurating swellings.', 'An abscess is a localized collection of pus.', 'Location, tenderness and depth inform clinical examination and additional assessment.', 'Inflamed cyst, cellulitis and other painful swellings.', sutra(25), 'https://medlineplus.gov/ency/article/000863.htm', ['fistula', 'skin'], ['2', '7']],
  '7': ['Bhagna', 'Fracture and dislocation', 'The classical injury category includes bony injury and joint displacement.', 'A fracture disrupts bone continuity. A dislocation alters joint alignment.', 'Alignment, neurovascular findings and imaging inform clinical assessment.', 'Contusion, ligament injury and combined fracture-dislocation.', wounds, 'https://openstax.org/books/anatomy-and-physiology-2e/pages/6-5-fractures-bone-repair', ['fracture'], ['bandhana-karma']],
  '8': ['Granthi & Arbuda', 'Nodular and tumour-related concepts', 'A comparative entry for two classical categories of swelling.', 'Cystic, inflammatory and neoplastic lesions can all present as lumps.', 'Clinical assessment considers growth, depth and characteristics.', 'Cyst, lipoma, abscess and neoplasm.', sutra(25), lumps, ['skin'], ['1']],
  parikartika: ['Parikartika', 'Anal fissure-related concept', 'Parikartika describes cutting pain, often studied in an anorectal context.', 'An anal fissure is a tear in the lining of the anal canal.', 'Timing of pain and bleeding and inspection inform assessment.', 'Haemorrhoids and other sources of anorectal pain.', wounds, 'https://www.fascrs.org/Web/Patients/Diseases-and-Conditions/A-Z/Anal-Fissure-Expanded-Information.aspx', ['fissure', 'piles'], []],
  gulma: ['Gulma', 'Abdominal mass-related concepts', 'The Uttaratantra differentiates patterns of localized abdominal symptoms by classical attribution.', 'A palpable abdominal mass is a finding with multiple possible causes.', 'History, site, examination and directed imaging help characterize an abdominal finding.', 'Bowel distension, enlarged organs and abdominal-wall lesions.', scan(276), 'https://medlineplus.gov/ency/article/003274.htm', ['gi'], []],
  granthi: ['Granthi', 'Cystic and nodular conditions', 'Granthi denotes a knot-like or nodular swelling.', 'Nodules may be cystic, solid or inflammatory.', 'Clinical examination considers size, depth, mobility and change over time.', 'Cyst, lipoma, lymph node and other soft-tissue lesions.', sutra(25), lumps, ['skin'], ['1', '3']],
  arbuda: ['Arbuda', 'Tumour-related concepts', 'A classical category of mass or persistent swelling.', 'Modern neoplastic swellings may be benign or malignant.', 'Examination, imaging and sometimes tissue evaluation characterize a swelling.', 'Cyst, inflammatory swelling and benign or malignant mass.', sutra(25), lumps, ['skin'], ['1']],
  vrana: ['Vrana', 'Wounds and ulcers', 'The wound chapter distinguishes traumatic and dosha-associated wounds and lists sixty measures.', 'Tissue repair involves overlapping inflammation, tissue formation and remodelling.', 'Depth, duration, surrounding tissue and underlying cause are separate assessment dimensions.', 'Traumatic injury, chronic ulcer and vascular or inflammatory tissue loss.', wounds, repair, ['ulcer', 'skin'], ['vrana-management', 'shashti-upakrama', 'dressing']],
  mutraghata: ['Mutraghata', 'Urinary retention-related concepts', 'The Uttaratantra lists multiple forms of suppressed or obstructed urination.', 'Urinary retention means incomplete bladder emptying and may involve obstruction or impaired bladder function.', 'History, examination and post-void residual urine measurement guide clinical assessment.', 'Outlet obstruction, impaired bladder contraction, medication effects and neurological causes.', scan(391), niddk + 'urologic-diseases/urinary-retention', ['urinary', 'stones'], []],
};
const categories: Record<string, string> = { parikartika: 'Anorectal', gulma: 'Abdominal', granthi: 'Swellings', arbuda: 'Swellings', vrana: 'Wounds & ulcers', mutraghata: 'Urinary' };
export const additionalDiseases: Disease[] = Object.entries(categories).map(([id, category]) => {
  const [name, modern_correlation, classical_description] = diseaseStudies[id];
  return {
    id, slug: id, name_sanskrit: name, name_english: name, category, body_system: category, modern_correlation,
    classical_description, synonyms: [], nidana: [], purvarupa: [], rupa: [], bheda: [], dosha_involvement: [],
    dushya_involvement: [], marma_involvement: [], sadhya_asadhyata: '', chikitsa_siddhanta: '',
    related_procedures: [], related_instruments: [], formulations: [], classical_reference: 'Sushruta Samhita',
  };
});
