import { motion } from 'framer-motion';
import { Bookmark } from 'lucide-react';
import { useBookmarks } from '../api/hooks';
import { SectionHeader } from '../components/ui/SectionHeader';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';

export default function BookmarksPage() {
  const { data: bookmarks = [], isLoading } = useBookmarks();

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <SectionHeader
        title="My Bookmarks & Collections"
        subtitle="Your saved Shalya Tantra topics, instruments, diseases, and personal study notes"
      />

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-[#0D4F4F] flex items-center gap-2">
          <Bookmark className="w-5 h-5 text-[#FF9933]" /> Saved Bookmarks
        </h2>
        {isLoading ? (
          <LoadingSpinner />
        ) : bookmarks.length === 0 ? (
          <EmptyState title="No bookmarks yet" description="Sign in and bookmark topics, instruments, or shlokas to see them here." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookmarks.map((b) => (
              <div key={b.id} className="bg-white rounded-xl border border-[#C8956C]/30 p-4">
                <p className="text-sm font-medium text-[#0D4F4F] capitalize">{b.entity_type} #{b.entity_id}</p>
                {b.notes && <p className="text-xs text-slate-600 mt-1">{b.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
