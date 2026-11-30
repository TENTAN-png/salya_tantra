import { BookOpen, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-gold/45 bg-cream-dark/50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="grid gap-6 md:grid-cols-3">
          {/* Brand & Heritage */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-dark-teal text-saffron">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-bold tracking-tight text-dark-teal">
                SUSHRUTA
              </span>
            </div>
            <p className="text-xs leading-relaxed text-warm-brown">
              A Digital Knowledge &amp; Research Explorer for Shalya Tantra — bridging classical Sanskrit surgical literature with transparent scientific indexing.
            </p>
            <p className="sanskrit text-xs text-saffron-700">
              &ldquo;शल्यं नाम विविधतृणकाष्ठपाषाणपांसुलोहलोष्टास्थिबालनखपूयास्रावदुष्टव्रणान्तर्गर्भशल्योद्धरणार्थम्&rdquo;
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-dark-teal">
              Core Modules
            </h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-warm-brown">
              <li>
                <Link to="/knowledge" className="hover:text-dark-teal hover:underline">
                  Shalya Tantra Overview
                </Link>
              </li>
              <li>
                <Link to="/samhita" className="hover:text-dark-teal hover:underline">
                  Sushruta Samhita
                </Link>
              </li>
              <li>
                <Link to="/procedures" className="hover:text-dark-teal hover:underline">
                  Ashtavidha Shastra Karma
                </Link>
              </li>
              <li>
                <Link to="/instruments" className="hover:text-dark-teal hover:underline">
                  Yantras &amp; Shastras
                </Link>
              </li>
              <li>
                <Link to="/rhinoplasty" className="hover:text-dark-teal hover:underline">
                  Historical Rhinoplasty
                </Link>
              </li>
              <li>
                <Link to="/research" className="hover:text-dark-teal hover:underline">
                  AYUSH &amp; CTRI Research
                </Link>
              </li>
            </ul>
          </div>

          {/* Educational Disclaimer */}
          <div className="rounded-xl border border-gold/45 bg-cream-light p-3.5 text-xs text-warm-brown">
            <div className="flex items-center gap-1.5 font-semibold text-dark-teal mb-1">
              <ShieldCheck className="h-4 w-4 text-saffron-700 shrink-0" />
              <span>Educational &amp; Historical Disclaimer</span>
            </div>
            <p className="leading-relaxed">
              Content is curated for academic study, historical preservation, and comparative research. Classical descriptions and reconstructions are not modern clinical or surgical protocols.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-gold/30 pt-4 text-[11px] text-warm-brown-light">
          <span>
            SUSHRUTA Digital Explorer · Classical Reference: Sushruta Samhita (Suśruta Project / CCRAS / Bhishagratna Archive)
          </span>
          <span>&copy; {new Date().getFullYear()} SUSHRUTA Academic Project</span>
        </div>
      </div>
    </footer>
  );
}
