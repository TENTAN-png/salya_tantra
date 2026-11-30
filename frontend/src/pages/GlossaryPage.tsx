import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { get } from '../api/client';
import { SectionHeader } from '../components/ui/SectionHeader';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function GlossaryPage() {
  const [selectedLetter, setSelectedLetter] = useState<string>('');
  const [search, setSearch] = useState('');
  const { data: terms = [], isLoading } = useQuery({
    queryKey: ['topics-glossary', search],
    queryFn: () => get<any[]>('/topics', { params: search ? { search } : undefined }),
  });

  const filtered = selectedLetter
    ? terms.filter((t) => (t.title || t.transliteration || '').toUpperCase().startsWith(selectedLetter))
    : terms;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <SectionHeader
        title="Sanskrit A–Z Terminology Glossary"
        subtitle="Searchable dictionary of Shalya Tantra terms with Devanagari, transliteration, and definitions"
      />

      <div className="flex flex-wrap gap-1.5 bg-white p-3 rounded-xl border border-[#C8956C]/30">
        <button
          onClick={() => setSelectedLetter('')}
          className={`px-2.5 py-1 rounded text-xs font-semibold ${!selectedLetter ? 'bg-[#FF9933] text-white' : 'text-[#5D4037] hover:bg-[#FFF8E7]'}`}
        >
          All
        </button>
        {LETTERS.map((l) => (
          <button
            key={l}
            onClick={() => setSelectedLetter(l)}
            className={`px-2.5 py-1 rounded text-xs font-semibold ${selectedLetter === l ? 'bg-[#FF9933] text-white' : 'text-[#5D4037] hover:bg-[#FFF8E7]'}`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5D4037]/60" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter terminology..."
          className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#C8956C]/40 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#FF9933]"
        />
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState title="No terms found" description="Try selecting a different letter or clearing the search." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((t) => (
            <div key={t.id} className="bg-white rounded-xl border border-[#C8956C]/30 p-4 shadow-sm">
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <h3 className="text-base font-semibold text-[#0D4F4F]">{t.title}</h3>
                {t.devanagari && <span className="sanskrit text-base text-[#FF9933]">{t.devanagari}</span>}
              </div>
              {t.summary && <p className="text-sm text-slate-600">{t.summary}</p>}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
