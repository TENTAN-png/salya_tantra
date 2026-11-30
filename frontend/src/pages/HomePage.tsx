import {
  Activity,
  ArrowRight,
  BookMarked,
  Compass,
  FlaskConical,
  Leaf,
  ScrollText,
  Sparkles,
  Stethoscope,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDashboardStats } from '../api/hooks';
import { Badge } from '../components/ui/Badge';
import { KnowledgeCard } from '../components/ui/KnowledgeCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ShlokaViewer } from '../components/viewer/ShlokaViewer';
import { ThreeDViewer } from '../components/viewer/ThreeDViewer';
import type { Shloka } from '../types';

const FEATURED_SHLOKA: Shloka = {
  id: 'su-su-1-17',
  samhita: 'Sushruta Samhita',
  sthana: 'Sutrasthana',
  chapter_number: 1,
  chapter_name: 'Vedotpatti Adhyaya',
  verse_number: '17',
  sanskrit_devanagari:
    'अष्टाविंशतिरप्युत्तराणि तत्राद्यं शल्यतन्त्रम्,\nतद्यथा — विविधतृणकाष्ठपाषाणपांसुलोहलोष्टास्थिबालनखपूयास्रावदुष्टव्रणान्तर्गर्भशल्योद्धरणार्थम्।',
  transliteration:
    'Aṣṭāviṁśatir apy uttarāṇi tatrādyaṁ śalyatantram,\ntadyathā — vividha-tṛṇa-kāṣṭha-pāṣāṇa-pāṁsu-loha-loṣṭāsthi-bāla-nakha-pūyāsrāva-duṣṭavraṇāntargarbha-śalyoddharaṇārtham.',
  word_meanings: [
    { word: 'शल्यतन्त्रम्', transliteration: 'śalyatantram', meaning: 'The science of surgery and foreign-body extraction' },
    { word: 'शल्य', transliteration: 'śalya', meaning: 'Any obstructing or harmful foreign body / surgical lesion' },
    { word: 'उद्धरणार्थम्', transliteration: 'uddharaṇārtham', meaning: 'For the purpose of extraction and remediation' },
  ],
  english_translation:
    'Among the eight branches of Ayurveda, Shalya Tantra stands foremost—concerned with the extraction of various foreign bodies such as grass, wood, stone, dust, metal, clods, bone, hair, nails, pus, exudates, vitiated wounds, and obstructed fetus, alongside surgical instrument and para-surgical interventions.',
  dalhana_commentary:
    'Acharya Dalhana explains that Shalya Tantra holds primacy because traumatic injuries and surgical conditions require immediate, decisive intervention to preserve life.',
  tags: ['Shalya Tantra', 'Sutrasthana', 'Foundations'],
  source_reference: 'Sushruta Samhita, Sutrasthana 1 (Academic Reference)',
};

const CORE_MODULES = [
  {
    title: 'Shalya Tantra Explorer',
    sanskritTitle: 'शल्य तन्त्र ज्ञान',
    description:
      'Foundational principles, historical evolution from Kashi, Sushruta Samhita structure, and Trividha Karma.',
    to: '/knowledge',
    imageUrl: '/images/archive/manuscripts_d29048aba8.jpg',
    icon: <Compass className="h-4 w-4" />,
    badges: [{ label: 'Foundations', variant: 'teal' as const }],
  },
  {
    title: 'Ashtavidha Shastra Karma',
    sanskritTitle: 'अष्टविध शस्त्रकर्म',
    description:
      'Detailed study of the eight classical surgical procedures: Chedana, Bhedana, Lekhana, Vedhana, Eshana, Aharana, Visravana, and Sivana.',
    to: '/procedures',
    imageUrl: '/images/archive/manuscripts_f0495d2418.jpg',
    icon: <Stethoscope className="h-4 w-4" />,
    badges: [{ label: '8 Procedures', variant: 'saffron' as const }],
  },
  {
    title: 'Yantras & Shastras 3D',
    sanskritTitle: 'यन्त्र-शस्त्र संग्रह',
    description:
      'Explore 101 blunt instruments (Yantras) and 20 sharp instruments (Shastras) with interactive 3D reconstructions and comparison tools.',
    to: '/instruments',
    imageUrl: '/images/archive/instruments_0dd7798f27.jpg',
    icon: <Wrench className="h-4 w-4" />,
    badges: [{ label: '3D Gallery', variant: 'gold' as const }],
  },
  {
    title: 'Historical Rhinoplasty',
    sanskritTitle: 'नासासन्धान',
    description:
      'Five-stage historical walkthrough of Nasa Sandhana (forehead/cheek flap reconstruction) and its documented legacy.',
    to: '/rhinoplasty',
    imageUrl: '/images/archive/manuscripts_adcbe82ae3.jpg',
    icon: <Sparkles className="h-4 w-4" />,
    badges: [{ label: '5 Stages', variant: 'saffron' as const }],
  },
  {
    title: 'Vyadhi Encyclopedia',
    sanskritTitle: 'व्याधि कोष',
    description:
      'Classical surgical disorders including Vrana, Arsha, Bhagandara, Ashmari, Granthi, and Marma Abhighata.',
    to: '/diseases',
    imageUrl: '/images/archive/anatomy_90b76bdcc3.jpg',
    icon: <Activity className="h-4 w-4" />,
    badges: [{ label: 'Clinical Reference', variant: 'brown' as const }],
  },
  {
    title: 'Research & AYUSH Evidence',
    sanskritTitle: 'अनुसन्धान',
    description:
      'Indexed PubMed, CCRAS, and CTRI records with transparent distinction between live, cached, and local literature.',
    to: '/research',
    imageUrl: '/images/archive/manuscripts_d19c0c73ac.jpg',
    icon: <FlaskConical className="h-4 w-4" />,
    badges: [{ label: 'Evidence Layer', variant: 'teal' as const }],
  },
  {
    title: 'Grantha & Manuscript Library',
    sanskritTitle: 'सुश्रुत संहिता एवं पाण्डुलिपि',
    description:
      '6-Sthana navigation with Padaccheda, Anvaya, Dalhana/Gayadasa commentaries, and digitized Wellcome/Bower manuscripts.',
    to: '/samhita',
    imageUrl: '/images/archive/manuscripts_14fe05fa60.jpg',
    icon: <ScrollText className="h-4 w-4" />,
    badges: [{ label: 'Section 2.1', variant: 'gold' as const }],
  },
  {
    title: 'Dravya & Glossary',
    sanskritTitle: 'द्रव्य एवं परिभाषा',
    description:
      'Medicinal plants used in wound healing and Ksharasutra alongside a searchable Sanskrit terminology lexicon.',
    to: '/plants',
    imageUrl: '/images/archive/plants_ecff66b86c.jpg',
    icon: <Leaf className="h-4 w-4" />,
    badges: [{ label: 'Botanicals', variant: 'success' as const }],
  },
  {
    title: 'Acharyas & Origins',
    sanskritTitle: 'आचार्य परम्परा',
    description:
      'Biographies of Sushruta, Dhanvantari, Vagbhata, Dalhana, Nagarjuna, and their ancient places of origin.',
    to: '/acharyas',
    imageUrl: '/images/archive/places_f4bfd820ae.jpg',
    icon: <Compass className="h-4 w-4" />,
    badges: [{ label: 'Lineage & Map', variant: 'saffron' as const }],
  },
  {
    title: 'DBMS Relation Graph',
    sanskritTitle: 'सम्बन्ध ज्ञानकोष',
    description:
      'Interactive explorer of M:M database links across Procedures, Instruments, Diseases, Dravyas, and Acharyas.',
    to: '/relations',
    imageUrl: '/images/archive/anatomy_a183135dd3.jpg',
    icon: <Activity className="h-4 w-4" />,
    badges: [{ label: 'DBMS Graph', variant: 'teal' as const }],
  },
];

export default function HomePage() {
  const { data: stats } = useDashboardStats();

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-gold/50 bg-gradient-to-br from-dark-teal via-dark-teal-dark to-[#052929] px-6 py-10 sm:px-10 sm:py-12 text-cream shadow-lg">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="saffron" size="md">
              Digital Knowledge &amp; Research Explorer
            </Badge>
            <span className="sanskrit text-sm text-gold-light">
              आयुर्वेदीय शल्य तन्त्र
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-cream">
            SUSHRUTA
          </h1>

          <p className="text-base sm:text-lg text-cream/90 leading-relaxed">
            Explore the classical surgical heritage of the{' '}
            <span className="font-semibold text-saffron">Sushruta Samhita</span>—from
            Ashtavidha Shastra Karma and interactive 3D Yantra-Shastra reconstructions
            to historical Nasa Sandhana and indexed AYUSH research.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/procedures"
              className="inline-flex items-center gap-2 rounded-xl bg-saffron px-5 py-2.5 text-sm font-semibold text-dark-teal-dark shadow-sm hover:bg-saffron-100 transition-colors"
            >
              <span>Explore Procedures</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/instruments"
              className="inline-flex items-center gap-2 rounded-xl border border-gold/60 bg-cream/10 px-5 py-2.5 text-sm font-semibold text-cream hover:bg-cream/20 transition-colors"
            >
              <Wrench className="h-4 w-4 text-saffron" />
              <span>3D Instrument Gallery</span>
            </Link>
            <Link
              to="/glossary"
              className="inline-flex items-center gap-2 rounded-xl border border-cream/20 px-4 py-2.5 text-sm font-medium text-cream/90 hover:bg-cream/10 transition-colors"
            >
              <BookMarked className="h-4 w-4 text-gold-light" />
              <span>Sanskrit Glossary</span>
            </Link>
          </div>
        </div>

        {/* Optional Live Stats Strip */}
        {stats && (
          <div className="relative z-10 mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-cream/15 pt-6">
            <div>
              <div className="text-2xl font-bold text-saffron">
                {stats.procedures_count}
              </div>
              <div className="text-xs text-cream/75">Surgical Procedures</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-saffron">
                {stats.instruments_count}
              </div>
              <div className="text-xs text-cream/75">Yantras &amp; Shastras</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-saffron">
                {stats.shlokas_count}
              </div>
              <div className="text-xs text-cream/75">Indexed Shlokas</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-saffron">
                {stats.research_count}
              </div>
              <div className="text-xs text-cream/75">Research Records</div>
            </div>
          </div>
        )}
      </section>

      {/* Module Explorer Grid */}
      <section className="space-y-5">
        <SectionHeader
          eyebrow="Knowledge Architecture"
          sanskritTitle="ज्ञानकोष विभागाः"
          title="Explore Shalya Tantra Modules"
          subtitle="Navigate interconnected classical texts, instruments, procedures, botanicals, and modern academic literature."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_MODULES.map((mod) => (
            <KnowledgeCard
              key={mod.to}
              title={mod.title}
              sanskritTitle={mod.sanskritTitle}
              description={mod.description}
              to={mod.to}
              imageUrl={mod.imageUrl}
              icon={mod.icon}
              badges={mod.badges}
            />
          ))}
        </div>
      </section>

      {/* Interactive Preview: Shloka + 3D Instrument */}
      <section className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-4">
          <SectionHeader
            eyebrow="Classical Foundation"
            title="Featured Sushruta Samhita Shloka"
            subtitle="Inspect Sanskrit verses with word-by-word Padachcheda and Dalhana commentary."
          />
          <ShlokaViewer shloka={FEATURED_SHLOKA} />
        </div>

        <div className="lg:col-span-5 space-y-4">
          <SectionHeader
            eyebrow="Interactive Laboratory"
            title="3D Yantra Preview"
            subtitle="Rotate, zoom, and inspect procedural reconstructions of classical instruments."
          />
          <ThreeDViewer
            instrumentType="svastika"
            instrumentName="Simhamukha Svastika Yantra"
            sanskritName="सिंहमुख स्वस्तिक यन्त्र"
            annotations={[
              {
                label: 'Kilaka (Central Pivot)',
                description: 'Hinged fulcrum uniting the two cruciform arms.',
                position: [0, 0, 0.15],
              },
              {
                label: 'Gripping Jaws',
                description: 'Shaped after animal jaws for extracting deep Shalya.',
                position: [0.1, 0.95, 0.08],
              },
            ]}
            heightClassName="h-[390px]"
          />
        </div>
      </section>
    </div>
  );
}
