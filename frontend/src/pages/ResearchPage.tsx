import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ExternalLink } from 'lucide-react';
import { useResearchPapers } from '../api/hooks';
import { SectionHeader } from '../components/ui/SectionHeader';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Badge } from '../components/ui/Badge';

export default function ResearchPage() {
  const [source, setSource] = useState<string>('');
  const [search, setSearch] = useState('');
  const { data, isLoading } = useResearchPapers({
    source: source || undefined,
    search: search || undefined,
  });
  const papers = data?.items ?? [];

  const sources = ['', 'ayush', 'pubmed', 'ctri', 'local'];

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <SectionHeader
        title="Research & Evidence Explorer"
        subtitle="Peer-reviewed publications, AYUSH research, CTRI records, and classical-to-modern evidence"
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {sources.map((s) => (
            <button
              key={s || 'all'}
              onClick={() => setSource(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                source === s ? 'bg-[#0D4F4F] text-white' : 'bg-white text-[#5D4037] border border-[#C8956C]/30'
              }`}
            >
              {s ? s.toUpperCase() : 'All Sources'}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5D4037]/60" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, authors, abstract..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#C8956C]/40 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#FF9933]"
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : papers.length === 0 ? (
        <EmptyState title="No research papers found" description="Try clearing your filters or search query." />
      ) : (
        <div className="space-y-4">
          {papers.map((p) => (
            <div key={p.id} className="bg-white rounded-xl border border-[#C8956C]/30 p-6 shadow-sm hover:shadow-md transition">
              <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                <h3 className="text-lg font-semibold text-[#0D4F4F]">{p.title}</h3>
                {p.source && <Badge variant="teal">{p.source.toUpperCase()}</Badge>}
              </div>
              <p className="text-xs text-[#5D4037] mb-3">
                {p.authors} {p.journal ? `• ${p.journal}` : ''} {p.year ? `(${p.year})` : ''}
              </p>
              {p.abstract && <p className="text-sm text-slate-600 mb-3 line-clamp-3">{p.abstract}</p>}
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#0D4F4F]">
                {p.doi && <span>DOI: {p.doi}</span>}
                {p.url && (
                  <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#FF9933] hover:underline">
                    View Source <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
