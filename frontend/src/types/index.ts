export type UserRole = 'student' | 'researcher' | 'practitioner' | 'admin';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  institution?: string | null;
  is_active: boolean;
  created_at: string;
}

export interface AuthTokens {
  access_token: string;
  token_type: string;
  expires_in?: number;
  user?: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  role?: UserRole;
  institution?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface ApiError {
  detail: string;
  status_code?: number;
}

export type SamhitaSthana =
  | 'Sutrasthana'
  | 'Nidanasthana'
  | 'Sharirasthana'
  | 'Chikitsasthana'
  | 'Kalpasthana'
  | 'Uttaratantra';

export interface WordMeaning {
  word: string;
  transliteration?: string;
  meaning: string;
}

export interface Shloka {
  id: string;
  samhita: string;
  sthana: SamhitaSthana | string;
  chapter_number: number;
  chapter_name?: string | null;
  verse_number: string;
  sanskrit_devanagari: string;
  transliteration: string;
  padaccheda?: string[];
  anvaya?: string | null;
  word_meanings: WordMeaning[];
  english_translation: string;
  hindi_translation?: string | null;
  dalhana_commentary?: string | null;
  gayadasa_commentary?: string | null;
  historical_context?: string | null;
  clinical_significance?: string | null;
  manuscript_image_url?: string | null;
  related_procedures?: Array<{ id: string; name: string; sanskrit_name?: string }>;
  related_instruments?: Array<{ id: string; name: string; sanskrit_name?: string }>;
  related_diseases?: Array<{ id: string; name_english: string; name_sanskrit?: string }>;
  related_medicines?: Array<{ id: string; sanskrit_name: string; botanical_name?: string }>;
  tags: string[];
  source_reference?: string | null;
}

export interface SamhitaChapter {
  id: string;
  samhita: string;
  sthana: SamhitaSthana | string;
  chapter_number: number;
  title_sanskrit: string;
  title_english: string;
  summary: string;
  shloka_count: number;
  key_topics: string[];
}

export interface KnowledgeTopic {
  id: string;
  slug: string;
  title: string;
  sanskrit_title?: string | null;
  category: string;
  summary: string;
  content: string;
  classical_reference: string;
  historical_note?: string | null;
  educational_disclaimer?: string | null;
  shlokas?: Shloka[];
  related_procedures?: string[];
  related_instruments?: string[];
  tags: string[];
}

export type ProcedureCategory =
  | 'Ashtavidha Shastra Karma'
  | 'Trividha Karma'
  | 'Anushastra Karma'
  | 'Reconstructive'
  | 'Para-surgical'
  | 'Emergency';

export type TrividhaPhase = 'Purvakarma' | 'Pradhanakarma' | 'Paschatkarma';

export interface ProcedureStep {
  step_number: number;
  title: string;
  sanskrit_term?: string | null;
  description: string;
  instruments_used?: string[];
  precautions?: string | null;
}

export interface ProcedureImage {
  url: string;
  title: string;
  category: string;
  source_page?: string;
  license?: string;
  credit?: string;
}

export interface SurgicalProcedure {
  id: string;
  slug: string;
  name: string;
  sanskrit_name: string;
  transliteration?: string | null;
  category: ProcedureCategory | string;
  trividha_phase?: TrividhaPhase | string | null;
  summary: string;
  classical_description: string;
  indications: string[];
  contraindications: string[];
  steps: ProcedureStep[];
  image_url?: string | null;
  gallery_images?: ProcedureImage[];
  procedure_3d_type?: string;
  instruments?: SurgicalInstrumentSummary[];
  medicines?: string[];
  classical_reference: string;
  shloka?: Shloka | null;
  modern_correlation?: string | null;
  educational_disclaimer: string;
  geographical_origin?: string | null;
}

export type InstrumentType = 'Yantra' | 'Shastra' | 'Anushastra';

export type YantraSubcategory =
  | 'Svastika'
  | 'Sandamsha'
  | 'Tala'
  | 'Nadi'
  | 'Shalaka'
  | 'Upayantra';

export type ProceduralInstrumentModel =
  | 'svastika'
  | 'sandamsha'
  | 'mandalagra'
  | 'shalaka'
  | 'nadi'
  | 'karapatra'
  | 'default';

export interface InstrumentAnnotation {
  id?: string;
  label: string;
  description: string;
  position: [number, number, number];
}

export interface SurgicalInstrumentSummary {
  id: string;
  slug: string;
  name: string;
  sanskrit_name: string;
  instrument_type: InstrumentType | string;
  subcategory?: YantraSubcategory | string | null;
  short_description: string;
  image_url?: string | null;
  model_url?: string | null;
  procedural_model_type?: ProceduralInstrumentModel | string | null;
}

export interface SurgicalInstrument extends SurgicalInstrumentSummary {
  transliteration?: string | null;
  classical_count?: number | null;
  dimensions_classical?: string | null;
  material?: string | null;
  animal_resemblance?: string | null;
  classical_description: string;
  primary_uses: string[];
  handling_technique?: string | null;
  shastra_karma_types: string[];
  modern_equivalent?: string | null;
  historical_reference: string;
  shloka?: Shloka | null;
  annotations?: InstrumentAnnotation[];
  museum_source?: string | null;
  license?: string | null;
}

export interface InstrumentComparison {
  instruments: SurgicalInstrument[];
  comparison_fields: string[];
}

export interface Disease {
  id: string;
  slug: string;
  name_sanskrit: string;
  name_english: string;
  synonyms: string[];
  category: string;
  body_system: string;
  definition_nirukti?: string | null;
  classical_description: string;
  nidana: string[];
  samprapti?: string | null;
  purvarupa: string[];
  rupa: string[];
  bheda: string[];
  dosha_involvement: string[];
  dushya_involvement: string[];
  srotas?: string | null;
  marma_involvement: string[];
  sadhya_asadhyata: string;
  chikitsa_siddhanta: string;
  related_procedures: string[];
  related_instruments: string[];
  formulations: string[];
  modern_correlation?: string | null;
  correlation_confidence?: 'established' | 'probable' | 'uncertain' | string;
  classical_reference: string;
  shloka?: Shloka | null;
}

export interface RhinoplastyStage {
  id: string;
  stage_number: number;
  title: string;
  sanskrit_title?: string | null;
  historical_period: string;
  description: string;
  anatomical_notes: string;
  instruments_used: string[];
  botanical_materials: string[];
  image_url?: string | null;
  classical_reference: string;
  shloka?: Shloka | null;
  educational_disclaimer?: string | null;
}

export interface MedicinalPlant {
  id: string;
  slug: string;
  sanskrit_name: string;
  botanical_name: string;
  family: string;
  english_name: string;
  regional_names: Record<string, string>;
  useful_parts: string[];
  rasa: string[];
  guna: string[];
  virya: string;
  vipaka: string;
  surgical_applications: string[];
  formulations: string[];
  habitat?: string | null;
  distribution?: string | null;
  image_url?: string | null;
  safety_notes?: string | null;
  references: string[];
}

export type ResearchSource =
  | 'PubMed'
  | 'PubMed Central'
  | 'CCRAS'
  | 'CTRI'
  | 'AYUSH Portal'
  | 'Local Library';

export type DataOrigin = 'live' | 'cached' | 'local';

export interface ResearchPaper {
  id: string;
  title: string;
  authors: string[];
  journal?: string | null;
  publication_date?: string | null;
  year?: number | null;
  abstract: string;
  doi?: string | null;
  pmid?: string | null;
  pmcid?: string | null;
  ctri_id?: string | null;
  url?: string | null;
  source: ResearchSource | string;
  data_origin: DataOrigin | string;
  keywords: string[];
  study_type?: string | null;
  related_topics?: string[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  sanskrit_devanagari: string;
  transliteration: string;
  category: string;
  definition: string;
  etymology?: string | null;
  classical_reference?: string | null;
  related_terms?: string[];
}

export type MultimediaAssetType = 'image' | 'diagram' | 'video' | 'audio' | '3d_model';

export interface MultimediaAsset {
  id: string;
  title: string;
  asset_type: MultimediaAssetType | string;
  description: string;
  url: string;
  thumbnail_url?: string | null;
  source_name: string;
  license: string;
  attribution?: string | null;
  category: string;
  tags: string[];
}

export interface AcharyaProfile {
  id: string;
  slug: string;
  name: string;
  sanskrit_name?: string | null;
  period: string;
  birthplace?: string | null;
  region: string;
  texts: string[];
  contributions: string[];
  biography: string;
  references: string[];
}

export type BookmarkEntityType =
  | 'shloka'
  | 'instrument'
  | 'procedure'
  | 'disease'
  | 'research'
  | 'plant'
  | 'glossary'
  | 'knowledge';

export interface BookmarkItem {
  id: string;
  entity_type: BookmarkEntityType;
  entity_id: string;
  title: string;
  subtitle?: string | null;
  url: string;
  notes?: string | null;
  created_at: string;
}

export interface CreateBookmarkRequest {
  entity_type: BookmarkEntityType;
  entity_id: string;
  title: string;
  subtitle?: string;
  url: string;
  notes?: string;
}

export interface GlobalSearchResult {
  id: string;
  entity_type: BookmarkEntityType | string;
  title: string;
  sanskrit_title?: string | null;
  subtitle?: string | null;
  snippet?: string | null;
  url: string;
  score?: number;
}

export interface GlobalSearchResponse {
  query: string;
  total: number;
  results: GlobalSearchResult[];
}

export interface DashboardStats {
  procedures_count: number;
  instruments_count: number;
  diseases_count: number;
  shlokas_count: number;
  research_count: number;
  plants_count: number;
  glossary_count: number;
}
