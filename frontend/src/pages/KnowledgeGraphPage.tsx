import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Database, Network } from 'lucide-react';
import { Link } from 'react-router-dom';
import { get } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SectionHeader } from '../components/ui/SectionHeader';

const TYPE_COLORS: Record<string, 'saffron' | 'teal' | 'gold' | 'brown' | 'success'> = {
  procedure: 'saffron',
  instrument: 'gold',
  disease: 'brown',
  medicine: 'success',
  acharya: 'teal',
};

export default function KnowledgeGraphPage() {
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['knowledge-graph'],
    queryFn: () => get<any>('/knowledge/graph'),
  });

  const nodes: any[] = data?.nodes ?? [];
  const edges: any[] = data?.edges ?? [];
  const summary = data?.summary;

  const filteredNodes =
    selectedType === 'all' ? nodes : nodes.filter((n) => n.type === selectedType);

  const activeNode = nodes.find((n) => n.id === selectedNodeId) ?? filteredNodes[0] ?? null;
  const connectedEdges = activeNode
    ? edges.filter((e) => e.source === activeNode.id || e.target === activeNode.id)
    : [];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="DBMS Relational Explorer"
        sanskritTitle="सम्बन्ध ज्ञानकोष"
        title="Interconnected Knowledge Graph"
        subtitle="Inspect many-to-many (M:M) relational links connecting Procedures, Yantras & Shastras, Diseases, Dravyas, and Acharyas."
      />

      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-xl border border-gold/40 bg-cream-light p-3 text-center">
            <div className="text-xl font-bold text-dark-teal">{summary.total_nodes}</div>
            <div className="text-xs text-warm-brown">Total Entities</div>
          </div>
          <div className="rounded-xl border border-gold/40 bg-cream-light p-3 text-center">
            <div className="text-xl font-bold text-saffron-700">{summary.total_edges}</div>
            <div className="text-xs text-warm-brown">M:M Relations</div>
          </div>
          <div className="rounded-xl border border-gold/40 bg-cream-light p-3 text-center">
            <div className="text-xl font-bold text-dark-teal">{summary.procedures}</div>
            <div className="text-xs text-warm-brown">Procedures</div>
          </div>
          <div className="rounded-xl border border-gold/40 bg-cream-light p-3 text-center">
            <div className="text-xl font-bold text-dark-teal">{summary.instruments}</div>
            <div className="text-xs text-warm-brown">Instruments</div>
          </div>
          <div className="rounded-xl border border-gold/40 bg-cream-light p-3 text-center">
            <div className="text-xl font-bold text-dark-teal">{summary.diseases}</div>
            <div className="text-xs text-warm-brown">Diseases</div>
          </div>
          <div className="rounded-xl border border-gold/40 bg-cream-light p-3 text-center">
            <div className="text-xl font-bold text-dark-teal">{summary.medicines}</div>
            <div className="text-xs text-warm-brown">Dravyas</div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {['all', 'procedure', 'instrument', 'disease', 'medicine', 'acharya'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setSelectedType(t)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize border transition-colors ${
              selectedType === t
                ? 'bg-dark-teal text-cream border-dark-teal'
                : 'bg-cream-light text-warm-brown-dark border-gold/40 hover:border-saffron'
            }`}
          >
            {t === 'all' ? 'All Entities' : `${t}s`}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingSpinner label="Building relational graph..." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Entity List */}
          <div className="lg:col-span-5 rounded-2xl border border-gold/45 bg-cream-light p-4 space-y-2 max-h-[540px] overflow-y-auto">
            <div className="flex items-center gap-2 px-1 pb-2 text-xs font-bold uppercase tracking-wider text-dark-teal">
              <Database className="h-4 w-4 text-saffron-700" />
              <span>Select Entity Node ({filteredNodes.length})</span>
            </div>
            {filteredNodes.map((node) => (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedNodeId(node.id)}
                className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                  activeNode?.id === node.id
                    ? 'border-saffron bg-saffron-50 shadow-xs'
                    : 'border-gold/30 bg-cream hover:border-saffron'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold text-dark-teal truncate">{node.label}</div>
                  {node.sanskrit && (
                    <div className="sanskrit text-saffron-700 truncate">{node.sanskrit}</div>
                  )}
                </div>
                <Badge variant={TYPE_COLORS[node.type] ?? 'teal'} size="sm">
                  {node.type}
                </Badge>
              </button>
            ))}
          </div>

          {/* Connected Relations Panel */}
          <div className="lg:col-span-7 rounded-2xl border border-gold/45 bg-cream-light p-6 space-y-4">
            {activeNode ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gold/30 pb-4">
                  <div>
                    <Badge variant={TYPE_COLORS[activeNode.type] ?? 'teal'} size="sm">
                      {activeNode.type}
                    </Badge>
                    <h3 className="mt-1 text-xl font-bold text-dark-teal">{activeNode.label}</h3>
                    {activeNode.sanskrit && (
                      <p className="sanskrit text-sm text-saffron-700">{activeNode.sanskrit}</p>
                    )}
                  </div>
                  <Link
                    to={activeNode.url}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-dark-teal px-4 py-2 text-xs font-semibold text-cream hover:bg-dark-teal-light transition-colors"
                  >
                    <span>Open Full Page</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="flex items-center gap-2 text-sm font-semibold text-dark-teal">
                  <Network className="h-4 w-4 text-saffron-700" />
                  <span>Connected DBMS Relationships ({connectedEdges.length})</span>
                </div>

                {connectedEdges.length === 0 ? (
                  <p className="text-xs text-warm-brown">No direct M:M edges recorded for this node.</p>
                ) : (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {connectedEdges.map((edge, idx) => {
                      const otherId = edge.source === activeNode.id ? edge.target : edge.source;
                      const otherNode = nodes.find((n) => n.id === otherId);
                      if (!otherNode) return null;
                      return (
                        <div
                          key={`${edge.source}-${edge.target}-${idx}`}
                          className="rounded-xl border border-gold/35 bg-cream p-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-saffron-700">
                              {edge.relation}
                            </span>
                            <Badge variant={TYPE_COLORS[otherNode.type] ?? 'teal'} size="sm">
                              {otherNode.type}
                            </Badge>
                          </div>
                          <div className="font-semibold text-sm text-dark-teal">{otherNode.label}</div>
                          <div className="flex items-center justify-between pt-1">
                            <button
                              type="button"
                              onClick={() => setSelectedNodeId(otherNode.id)}
                              className="text-[11px] font-medium text-warm-brown hover:text-dark-teal underline"
                            >
                              Focus in Graph
                            </button>
                            <Link
                              to={otherNode.url}
                              className="text-[11px] font-semibold text-dark-teal hover:text-saffron-700"
                            >
                              Navigate →
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-warm-brown">Select a node to inspect its relationships.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
