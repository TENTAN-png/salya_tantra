import { useState } from 'react';
import { motion } from 'framer-motion';
import { Film, Volume2, PlayCircle, Image as ImageIcon } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { get } from '../api/client';
import { SectionHeader } from '../components/ui/SectionHeader';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Badge } from '../components/ui/Badge';

export default function MultimediaPage() {
  const [type, setType] = useState<string>('');
  const { data: items = [], isLoading } = useQuery({
    queryKey: ['media', type],
    queryFn: () => get<any[]>('/media', { params: type ? { type } : undefined }),
  });

  const tabs = [
    { id: '', label: 'All Media', icon: Film },
    { id: 'video', label: 'Videos', icon: PlayCircle },
    { id: 'audio', label: 'Audio', icon: Volume2 },
    { id: 'animation', label: 'Animations', icon: Film },
    { id: 'diagram', label: 'Diagrams', icon: ImageIcon },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <SectionHeader
        title="Multimedia Learning Centre"
        subtitle="Educational videos, audio narrations, 2D/3D surgical animations, and anatomical diagrams"
      />

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id || 'all'}
              onClick={() => setType(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                type === t.id ? 'bg-[#0D4F4F] text-white' : 'bg-white text-[#5D4037] border border-[#C8956C]/30'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <EmptyState title="No multimedia items yet" description="Videos, audio lessons, and diagrams will appear here." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div key={item.id} className="overflow-hidden bg-white rounded-xl border border-[#C8956C]/30 shadow-sm flex flex-col">
              {item.url && (
                <div className="h-44 w-full overflow-hidden border-b border-[#C8956C]/25 bg-[#FFF8E7]">
                  <img src={item.url} alt={item.title} loading="lazy" className="h-full w-full object-cover" />
                </div>
              )}
              <div className="p-5 flex-1">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="saffron">{item.type}</Badge>
                  {item.duration && <span className="text-xs text-[#5D4037]">{item.duration}</span>}
                </div>
                <h3 className="text-base font-semibold text-[#0D4F4F] mb-2">{item.title}</h3>
                {item.caption && <p className="text-sm text-slate-600 mb-3">{item.caption}</p>}
                {item.attribution && <p className="text-xs text-[#5D4037]/80 truncate">Source: {item.attribution}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
