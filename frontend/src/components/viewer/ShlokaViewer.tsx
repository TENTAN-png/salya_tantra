import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Languages,
  Leaf,
  ScrollText,
  Sparkles,
  StickyNote,
  Stethoscope,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAddBookmark, useDeleteBookmark } from '../../api/hooks';
import type { Shloka } from '../../types';
import { Badge } from '../ui/Badge';

export interface ShlokaViewerProps {
  shloka: Shloka;
  isBookmarked?: boolean;
  bookmarkId?: string;
  onToggleBookmark?: (shloka: Shloka) => void;
  defaultExpandedCommentary?: boolean;
  className?: string;
}

export function ShlokaViewer({
  shloka,
  isBookmarked: controlledBookmarked,
  bookmarkId,
  onToggleBookmark,
  defaultExpandedCommentary = false,
  className = '',
}: ShlokaViewerProps) {
  const [copied, setCopied] = useState(false);
  const [localBookmarked, setLocalBookmarked] = useState(false);
  const [showWordMeanings, setShowWordMeanings] = useState(true);
  const [showCommentary, setShowCommentary] = useState(defaultExpandedCommentary);
  const [showNotes, setShowNotes] = useState(false);
  const [noteText, setNoteText] = useState(() => {
    try {
      return window.localStorage.getItem(`sushruta_note_${shloka.id}`) ?? '';
    } catch {
      return '';
    }
  });
  const [translationLang, setTranslationLang] = useState<'en' | 'hi'>('en');
  const [fontScale, setFontScale] = useState<'base' | 'lg'>('base');

  const addBookmark = useAddBookmark();
  const deleteBookmark = useDeleteBookmark();

  const bookmarked = controlledBookmarked ?? localBookmarked;

  function handleSaveNote(val: string) {
    setNoteText(val);
    try {
      window.localStorage.setItem(`sushruta_note_${shloka.id}`, val);
    } catch {
      // Ignore storage quota issues
    }
  }

  async function handleCopy() {
    const citation = `${shloka.samhita} · ${shloka.sthana} ${shloka.chapter_number}.${shloka.verse_number}`;
    const payload = [
      shloka.sanskrit_devanagari,
      shloka.transliteration,
      `"${shloka.english_translation}"`,
      `— ${citation}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  function handleBookmarkClick() {
    if (onToggleBookmark) {
      onToggleBookmark(shloka);
      return;
    }

    if (bookmarked && bookmarkId) {
      deleteBookmark.mutate(bookmarkId, {
        onSuccess: () => setLocalBookmarked(false),
      });
    } else if (!bookmarked) {
      setLocalBookmarked(true);
      addBookmark.mutate(
        {
          entity_type: 'shloka',
          entity_id: shloka.id,
          title: `${shloka.samhita} ${shloka.sthana} ${shloka.chapter_number}.${shloka.verse_number}`,
          subtitle: shloka.english_translation.slice(0, 120),
          url: `/samhita?shloka=${encodeURIComponent(shloka.id)}`,
        },
        { onError: () => {} },
      );
    } else {
      setLocalBookmarked(false);
    }
  }

  const hasCommentary = Boolean(
    shloka.dalhana_commentary || shloka.gayadasa_commentary || shloka.clinical_significance || shloka.historical_context,
  );

  const hasRelations = Boolean(
    shloka.related_procedures?.length ||
      shloka.related_instruments?.length ||
      shloka.related_diseases?.length ||
      shloka.related_medicines?.length,
  );

  return (
    <article
      className={`overflow-hidden rounded-2xl border border-gold/50 bg-cream-light shadow-sm ${className}`}
    >
      {/* Citation Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/35 bg-gradient-to-r from-dark-teal to-dark-teal-dark px-5 py-3.5 text-cream">
        <div className="flex flex-wrap items-center gap-2">
          <ScrollText className="h-4 w-4 text-saffron shrink-0" aria-hidden="true" />
          <span className="text-sm font-semibold tracking-wide">
            {shloka.samhita}
          </span>
          <span className="text-gold-light" aria-hidden="true">·</span>
          <span className="text-xs sm:text-sm text-cream/90">
            {shloka.sthana} {shloka.chapter_number}.{shloka.verse_number}
          </span>
          {shloka.chapter_name && (
            <span className="hidden sm:inline text-xs text-gold-light">
              ({shloka.chapter_name})
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowNotes((prev) => !prev)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors ${
              showNotes || noteText
                ? 'border-saffron bg-saffron/20 text-cream'
                : 'border-cream/20 bg-cream/10 text-cream hover:bg-cream/20'
            }`}
          >
            <StickyNote className="h-3.5 w-3.5" />
            <span>Note</span>
          </button>

          <button
            type="button"
            onClick={() => setFontScale((prev) => (prev === 'base' ? 'lg' : 'base'))}
            title="Toggle Sanskrit text size"
            className="rounded-lg border border-cream/20 bg-cream/10 px-2 py-1 text-xs font-medium text-cream hover:bg-cream/20 transition-colors"
          >
            {fontScale === 'base' ? 'A+' : 'A-'}
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label="Copy shloka and translation"
            className="inline-flex items-center gap-1.5 rounded-lg border border-cream/20 bg-cream/10 px-2.5 py-1 text-xs font-medium text-cream hover:bg-cream/20 transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-saffron" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleBookmarkClick}
            aria-pressed={bookmarked}
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark shloka'}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              bookmarked
                ? 'border-saffron bg-saffron text-dark-teal-dark'
                : 'border-cream/20 bg-cream/10 text-cream hover:bg-cream/20'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? 'fill-current' : ''}`} />
            <span>{bookmarked ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Sanskrit Devanagari Block + Optional Manuscript Folio Preview */}
        <div className="grid gap-4 md:grid-cols-12 items-center">
          <div className={`${shloka.manuscript_image_url ? 'md:col-span-9' : 'md:col-span-12'} rounded-xl border border-saffron/30 bg-gradient-to-br from-saffron-50/70 via-cream to-cream-dark/40 px-5 py-4 text-center`}>
            <p
              className={`sanskrit font-semibold text-warm-brown-dark whitespace-pre-line ${
                fontScale === 'lg' ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
              }`}
            >
              {shloka.sanskrit_devanagari}
            </p>

            {shloka.transliteration && (
              <p className="mt-3 text-sm italic text-dark-teal/90 whitespace-pre-line leading-relaxed">
                {shloka.transliteration}
              </p>
            )}
          </div>

          {shloka.manuscript_image_url && (
            <div className="md:col-span-3 overflow-hidden rounded-xl border border-gold/40 bg-cream-dark">
              <img
                src={shloka.manuscript_image_url}
                alt={`Manuscript folio for ${shloka.verse_number}`}
                loading="lazy"
                className="h-28 w-full object-cover"
              />
              <div className="px-2 py-1 text-[10px] font-medium text-warm-brown text-center bg-cream-light border-t border-gold/25">
                Digitized Manuscript Folio
              </div>
            </div>
          )}
        </div>

        {/* Personal Note Drawer */}
        {showNotes && (
          <div className="rounded-xl border border-saffron/40 bg-saffron-50/50 p-3 space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-dark-teal">
              Personal Study Note (Saved Locally)
            </label>
            <textarea
              rows={2}
              value={noteText}
              onChange={(e) => handleSaveNote(e.target.value)}
              placeholder="Write your clinical correlation, exam notes, or cross-references..."
              className="w-full rounded-lg border border-gold/40 bg-white p-2 text-xs text-warm-brown-dark focus:border-saffron focus:outline-none"
            />
          </div>
        )}

        {/* Padaccheda & Anvaya */}
        {(shloka.padaccheda?.length || shloka.anvaya) && (
          <div className="rounded-xl border border-gold/30 bg-cream p-3.5 space-y-2">
            {shloka.padaccheda && shloka.padaccheda.length > 0 && (
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-dark-teal mr-2">
                  Padaccheda (पदच्छेद):
                </span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {shloka.padaccheda.map((token, idx) => (
                    <span
                      key={`${token}-${idx}`}
                      className="rounded-md border border-gold/35 bg-cream-light px-2 py-0.5 text-xs text-warm-brown-dark"
                    >
                      {token}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {shloka.anvaya && (
              <p className="text-xs text-warm-brown">
                <span className="font-bold text-dark-teal">Anvaya: </span>
                <span className="italic">{shloka.anvaya}</span>
              </p>
            )}
          </div>
        )}

        {/* Word-by-Word Meanings */}
        {shloka.word_meanings && shloka.word_meanings.length > 0 && (
          <div className="rounded-xl border border-gold/35 bg-cream/70">
            <button
              type="button"
              onClick={() => setShowWordMeanings((prev) => !prev)}
              aria-expanded={showWordMeanings}
              className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-dark-teal hover:bg-cream-dark/40 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-3.5 w-3.5 text-saffron-700" />
                Word-by-Word Meanings ({shloka.word_meanings.length})
              </span>
              {showWordMeanings ? (
                <ChevronUp className="h-4 w-4 text-warm-brown" />
              ) : (
                <ChevronDown className="h-4 w-4 text-warm-brown" />
              )}
            </button>

            <AnimatePresence initial={false}>
              {showWordMeanings && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden border-t border-gold/25"
                >
                  <div className="grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-3">
                    {shloka.word_meanings.map((wm, idx) => (
                      <div
                        key={`${wm.word}-${idx}`}
                        className="rounded-lg border border-gold/25 bg-cream-light px-3 py-2 text-xs"
                      >
                        <div className="flex items-baseline gap-1.5">
                          <span className="sanskrit font-semibold text-saffron-700 text-sm">
                            {wm.word}
                          </span>
                          {wm.transliteration && (
                            <span className="italic text-warm-brown-light">
                              ({wm.transliteration})
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-warm-brown-dark leading-snug">
                          {wm.meaning}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Translations */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-dark-teal">
              <Languages className="h-3.5 w-3.5 text-saffron-700" />
              Translation
            </span>

            {shloka.hindi_translation && (
              <div
                className="inline-flex rounded-lg border border-gold/40 bg-cream p-0.5 text-xs"
                role="tablist"
                aria-label="Translation language"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={translationLang === 'en'}
                  onClick={() => setTranslationLang('en')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    translationLang === 'en'
                      ? 'bg-dark-teal text-cream'
                      : 'text-warm-brown hover:text-dark-teal'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={translationLang === 'hi'}
                  onClick={() => setTranslationLang('hi')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    translationLang === 'hi'
                      ? 'bg-dark-teal text-cream'
                      : 'text-warm-brown hover:text-dark-teal'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            )}
          </div>

          <p
            className={`leading-relaxed text-warm-brown-dark ${
              translationLang === 'hi' ? 'sanskrit text-base' : 'text-sm sm:text-base'
            }`}
          >
            {translationLang === 'hi' && shloka.hindi_translation
              ? shloka.hindi_translation
              : shloka.english_translation}
          </p>
        </div>

        {/* Classical Commentaries Comparison (Dalhana vs Gayadasa) */}
        {hasCommentary && (
          <div className="rounded-xl border border-dark-teal/20 bg-dark-teal-50/50">
            <button
              type="button"
              onClick={() => setShowCommentary((prev) => !prev)}
              aria-expanded={showCommentary}
              className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-dark-teal hover:bg-dark-teal/5 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-saffron-700" />
                Classical Commentaries &amp; Historical Context
              </span>
              {showCommentary ? (
                <ChevronUp className="h-4 w-4 text-dark-teal" />
              ) : (
                <ChevronDown className="h-4 w-4 text-dark-teal" />
              )}
            </button>

            <AnimatePresence initial={false}>
              {showCommentary && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden border-t border-dark-teal/15"
                >
                  <div className="grid gap-3 p-4 md:grid-cols-2 text-sm text-warm-brown-dark">
                    {shloka.dalhana_commentary && (
                      <div className="rounded-lg border border-gold/30 bg-cream-light p-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-dark-teal mb-1">
                          Dalhana Commentary (Nibandha Sangraha)
                        </h4>
                        <p className="text-xs leading-relaxed text-warm-brown">
                          {shloka.dalhana_commentary}
                        </p>
                      </div>
                    )}

                    {shloka.gayadasa_commentary && (
                      <div className="rounded-lg border border-gold/30 bg-cream-light p-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-dark-teal mb-1">
                          Gayadasa / Parallel Commentary
                        </h4>
                        <p className="text-xs leading-relaxed text-warm-brown">
                          {shloka.gayadasa_commentary}
                        </p>
                      </div>
                    )}

                    {(shloka.historical_context || shloka.clinical_significance) && (
                      <div className="md:col-span-2 rounded-lg border border-saffron/30 bg-saffron-50/40 p-3 text-xs space-y-1">
                        {shloka.historical_context && (
                          <p><span className="font-semibold text-dark-teal">Historical Context:</span> {shloka.historical_context}</p>
                        )}
                        {shloka.clinical_significance && (
                          <p><span className="font-semibold text-saffron-700">Surgical Significance:</span> {shloka.clinical_significance}</p>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Clickable Related Clinical Concepts, Procedures, Instruments, Diseases, Medicines */}
        {hasRelations && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-gold/25">
            {shloka.related_procedures?.map((p) => (
              <Link
                key={`proc-${p.id}`}
                to={`/procedures/${p.id}`}
                className="inline-flex items-center gap-1 rounded-lg border border-saffron/40 bg-saffron-50 px-2.5 py-1 text-xs font-medium text-dark-teal hover:bg-saffron-100"
              >
                <Stethoscope className="h-3 w-3 text-saffron-700" />
                <span>{p.name}</span>
              </Link>
            ))}
            {shloka.related_instruments?.map((i) => (
              <Link
                key={`inst-${i.id}`}
                to={`/instruments/${i.id}`}
                className="inline-flex items-center gap-1 rounded-lg border border-gold/50 bg-cream px-2.5 py-1 text-xs font-medium text-dark-teal hover:border-saffron"
              >
                <Wrench className="h-3 w-3 text-saffron-700" />
                <span>{i.name}</span>
              </Link>
            ))}
            {shloka.related_diseases?.map((d) => (
              <Link
                key={`dis-${d.id}`}
                to={`/diseases/${d.id}`}
                className="inline-flex items-center gap-1 rounded-lg border border-gold/50 bg-cream px-2.5 py-1 text-xs font-medium text-dark-teal hover:border-saffron"
              >
                <Activity className="h-3 w-3 text-saffron-700" />
                <span>{d.name_english}</span>
              </Link>
            ))}
            {shloka.related_medicines?.map((m) => (
              <Link
                key={`med-${m.id}`}
                to="/plants"
                className="inline-flex items-center gap-1 rounded-lg border border-gold/50 bg-cream px-2.5 py-1 text-xs font-medium text-dark-teal hover:border-saffron"
              >
                <Leaf className="h-3 w-3 text-saffron-700" />
                <span>{m.sanskrit_name}</span>
              </Link>
            ))}
          </div>
        )}

        {/* Tags & Source Reference */}
        {(shloka.tags.length > 0 || shloka.source_reference) && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gold/25">
            <div className="flex flex-wrap items-center gap-1.5">
              {shloka.tags.map((tag) => (
                <Badge key={tag} variant="gold" size="sm">
                  #{tag}
                </Badge>
              ))}
            </div>
            {shloka.source_reference && (
              <span className="text-[11px] text-warm-brown-light">
                Source: {shloka.source_reference}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
