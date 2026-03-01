import { useState, useEffect } from 'react';
import { getAllAnalyses, deleteAnalysis, toggleFavorite, clearAllAnalyses, exportAllData, importAllData, type AnalysisRecord } from '@/lib/memory';
import { Button } from '@/components/ui/button';
import { Database, Trash2, Star, Download, Upload, Search, Filter, X } from 'lucide-react';
import { Streamdown } from 'streamdown';
import { toast } from 'sonner';

const TYPE_LABELS: Record<string, { label: string; color: string }> = {
  links: { label: 'Links', color: 'text-primary' },
  youtube: { label: 'YouTube', color: 'text-neon-red' },
  channel: { label: 'Canal YT', color: 'text-neon-red' },
  web: { label: 'Web & Social', color: 'text-neon-green' },
  predictions: { label: 'Previsões', color: 'text-neon-yellow' },
  chat: { label: 'Chat', color: 'text-primary' },
  bingx: { label: 'BingX', color: 'text-neon-cyan' },
};

export default function AnalysisHistory() {
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showFavOnly, setShowFavOnly] = useState(false);

  const loadRecords = async () => {
    const all = await getAllAnalyses();
    setRecords(all);
  };

  useEffect(() => { loadRecords(); }, []);

  const filtered = records.filter(r => {
    if (filter !== 'all' && r.type !== filter) return false;
    if (showFavOnly && !r.favorite) return false;
    if (search && !r.title.toLowerCase().includes(search.toLowerCase()) && !r.content.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleDelete = async (id: string) => {
    await deleteAnalysis(id);
    toast.success('Análise removida');
    loadRecords();
  };

  const handleToggleFav = async (id: string) => {
    await toggleFavorite(id);
    loadRecords();
  };

  const handleExport = async () => {
    try {
      const json = await exportAllData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bitcoin-analyzer-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Dados exportados com sucesso!');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao exportar');
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const result = await importAllData(text);
        toast.success(`Importados: ${result.imported} itens. Erros: ${result.errors}`);
        loadRecords();
      } catch (err: any) {
        toast.error(err.message || 'Erro ao importar');
      }
    };
    input.click();
  };

  const handleClearAll = async () => {
    if (confirm('Tem certeza que deseja apagar TODO o histórico? Esta ação não pode ser desfeita.')) {
      await clearAllAnalyses();
      toast.success('Histórico limpo');
      loadRecords();
    }
  };

  return (
    <div className="terminal-card p-5 space-y-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-neon-cyan/15 flex items-center justify-center">
            <Database className="w-4 h-4 text-neon-cyan" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Memória & Histórico</h3>
            <p className="text-xs text-muted-foreground">{records.length} análises salvas · IndexedDB</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="p-2 rounded-md hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors" title="Exportar dados">
            <Download className="w-4 h-4" />
          </button>
          <button onClick={handleImport} className="p-2 rounded-md hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors" title="Importar dados">
            <Upload className="w-4 h-4" />
          </button>
          {records.length > 0 && (
            <button onClick={handleClearAll} className="p-2 rounded-md hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors" title="Limpar tudo">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar nas análises..."
            className="cyber-input w-full pl-9"
          />
        </div>
        <button
          onClick={() => setShowFavOnly(!showFavOnly)}
          className={`p-2 rounded-md border transition-colors ${showFavOnly ? 'bg-neon-yellow/20 border-neon-yellow/30 text-neon-yellow' : 'border-border/50 text-muted-foreground hover:text-foreground'}`}
        >
          <Star className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {['all', 'links', 'youtube', 'channel', 'web', 'predictions', 'chat'].map(t => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
              filter === t ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-secondary/30 text-muted-foreground border border-border/50 hover:bg-secondary/50'
            }`}
          >
            {t === 'all' ? 'Todos' : TYPE_LABELS[t]?.label || t}
          </button>
        ))}
      </div>

      {/* Records List */}
      <div className="space-y-2 max-h-[500px] overflow-y-auto scrollbar-thin pr-1">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <Database className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Nenhuma análise salva ainda</p>
            <p className="text-xs text-muted-foreground/60 mt-1">As análises serão salvas automaticamente aqui</p>
          </div>
        ) : (
          filtered.map(record => (
            <div key={record.id} className="rounded-md border border-border/50 bg-secondary/20 overflow-hidden animate-fade-in-up">
              <div
                className="flex items-center gap-3 p-3 cursor-pointer hover:bg-secondary/40 transition-colors"
                onClick={() => setExpanded(expanded === record.id ? null : record.id)}
              >
                <span className={`text-xs font-mono font-medium ${TYPE_LABELS[record.type]?.color || 'text-primary'}`}>
                  {TYPE_LABELS[record.type]?.label || record.type}
                </span>
                <span className="flex-1 text-sm text-foreground truncate">{record.title}</span>
                <span className="text-[10px] text-muted-foreground/60 font-mono shrink-0">
                  {new Date(record.createdAt).toLocaleDateString('pt-BR')}
                </span>
                <button
                  onClick={e => { e.stopPropagation(); handleToggleFav(record.id); }}
                  className={`shrink-0 ${record.favorite ? 'text-neon-yellow' : 'text-muted-foreground/30 hover:text-neon-yellow/60'}`}
                >
                  <Star className="w-3.5 h-3.5" fill={record.favorite ? 'currentColor' : 'none'} />
                </button>
                <button
                  onClick={e => { e.stopPropagation(); handleDelete(record.id); }}
                  className="shrink-0 text-muted-foreground/30 hover:text-destructive transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {expanded === record.id && (
                <div className="p-4 border-t border-border/30 bg-terminal-bg max-h-[400px] overflow-auto scrollbar-thin">
                  {record.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {record.tags.map(tag => (
                        <span key={tag} className="px-2 py-0.5 text-[10px] rounded-full bg-primary/10 text-primary border border-primary/20">{tag}</span>
                      ))}
                    </div>
                  )}
                  <div className="prose prose-invert prose-sm max-w-none [&_code]:font-mono [&_code]:text-primary [&_strong]:text-neon-green [&_h2]:text-primary [&_h3]:text-primary [&_a]:text-primary">
                    <Streamdown>{record.content}</Streamdown>
                  </div>
                  <div className="flex gap-2 mt-3 pt-3 border-t border-border/30">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(record.content);
                        toast.success('Copiado!');
                      }}
                      className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Copiar texto
                    </button>
                    <button
                      onClick={() => {
                        const blob = new Blob([record.content], { type: 'text/markdown' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${record.title.slice(0, 50)}.md`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Baixar .md
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
