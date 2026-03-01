import { useState, useEffect } from 'react';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import { callOpenRouter } from '@/lib/api';
import { getAllBookmarks, saveBookmark, deleteBookmark, updateBookmark, type Bookmark } from '@/lib/memory';
import { Button } from '@/components/ui/button';
import { Compass, Loader2, Search, Star, Trash2, Plus, ExternalLink, Sparkles, X } from 'lucide-react';
import { Streamdown } from 'streamdown';
import { toast } from 'sonner';

const CATEGORIES = [
  { value: 'news', label: '📰 Notícias', color: 'text-primary' },
  { value: 'analysis', label: '📊 Análise', color: 'text-neon-green' },
  { value: 'youtube', label: '📺 YouTube', color: 'text-neon-red' },
  { value: 'tool', label: '🛠️ Ferramentas', color: 'text-neon-yellow' },
  { value: 'social', label: '💬 Social', color: 'text-neon-cyan' },
  { value: 'exchange', label: '💱 Exchanges', color: 'text-primary' },
  { value: 'other', label: '📌 Outros', color: 'text-muted-foreground' },
];

const DISCOVER_TOPICS = [
  'Melhores sites de análise técnica de Bitcoin',
  'Canais do YouTube sobre Bitcoin em português',
  'Ferramentas gratuitas de análise on-chain',
  'Melhores fontes de notícias de criptomoedas',
  'Indicadores técnicos mais confiáveis para BTC',
  'Comunidades de trading de Bitcoin',
  'APIs gratuitas para dados de criptomoedas',
  'Podcasts sobre Bitcoin e cripto',
];

export default function DiscoverResources() {
  const { keys, hasOpenRouter } = useApiKeys();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [filterCat, setFilterCat] = useState<string>('all');
  const [adding, setAdding] = useState(false);
  const [newBookmark, setNewBookmark] = useState({ url: '', title: '', description: '', category: 'other' as Bookmark['category'], rating: 3 });

  const loadBookmarks = async () => {
    const all = await getAllBookmarks();
    setBookmarks(all);
  };

  useEffect(() => { loadBookmarks(); }, []);

  const handleDiscover = async (topic?: string) => {
    if (!hasOpenRouter) {
      toast.error('Configure o OpenRouter primeiro!');
      return;
    }
    const query = topic || searchQuery.trim();
    if (!query) return;

    setLoading(true);
    setSearchResult('');

    try {
      await callOpenRouter(keys.openRouter, [
        { role: 'system', content: 'Você é um curador especializado em recursos de Bitcoin e criptomoedas. Forneça recomendações detalhadas com URLs reais, descrições e avaliações de qualidade. Responda em português do Brasil.' },
        { role: 'user', content: `Pesquise e recomende os melhores recursos sobre: "${query}"

Para cada recurso, forneça:
- **Nome**: Nome do site/canal/ferramenta
- **URL**: Link direto (URL real e funcional)
- **Descrição**: O que oferece e por que é útil
- **Tipo**: Notícias / Análise / YouTube / Ferramenta / Social / Exchange
- **Avaliação**: ⭐ 1-5 estrelas com justificativa
- **Gratuito/Pago**: Se é gratuito ou tem plano pago

Forneça pelo menos 8-10 recursos de alta qualidade. Priorize recursos em português quando disponíveis, mas inclua os melhores em inglês também.

Ao final, inclua:
## 💡 Dicas de Uso
Como combinar esses recursos para uma análise mais completa.

## 🔗 Recursos Bônus
2-3 recursos menos conhecidos mas muito úteis.` },
      ], {
        online: true,
        model: 'google/gemini-2.0-flash-001',
        stream: true,
        onChunk: (text) => setSearchResult(text),
      });
    } catch (err: any) {
      toast.error(err.message || 'Erro ao buscar');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBookmark = async () => {
    if (!newBookmark.url || !newBookmark.title) {
      toast.error('URL e título são obrigatórios');
      return;
    }
    await saveBookmark(newBookmark);
    toast.success('Recurso salvo!');
    setAdding(false);
    setNewBookmark({ url: '', title: '', description: '', category: 'other', rating: 3 });
    loadBookmarks();
  };

  const handleDeleteBookmark = async (id: string) => {
    await deleteBookmark(id);
    toast.success('Recurso removido');
    loadBookmarks();
  };

  const handleRating = async (bookmark: Bookmark, rating: number) => {
    bookmark.rating = rating;
    await updateBookmark(bookmark);
    loadBookmarks();
  };

  const filteredBookmarks = bookmarks.filter(b => filterCat === 'all' || b.category === filterCat);

  return (
    <div className="terminal-card p-5 space-y-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-neon-green/15 flex items-center justify-center">
            <Compass className="w-4 h-4 text-neon-green" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Descobrir Recursos</h3>
            <p className="text-xs text-muted-foreground">Encontre os melhores sites, canais e ferramentas</p>
          </div>
        </div>
        <Button onClick={() => setAdding(!adding)} variant="outline" size="sm" className="text-xs">
          <Plus className="w-3 h-3 mr-1" /> Adicionar
        </Button>
      </div>

      {/* Search */}
      <div className="flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="O que você quer descobrir? Ex: melhores indicadores para BTC"
          className="cyber-input flex-1"
          onKeyDown={e => e.key === 'Enter' && handleDiscover()}
        />
        <Button onClick={() => handleDiscover()} disabled={loading || !hasOpenRouter} className="bg-neon-green/90 hover:bg-neon-green text-black">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </Button>
      </div>

      {/* Quick Topics */}
      <div className="flex flex-wrap gap-1.5">
        {DISCOVER_TOPICS.map(topic => (
          <button
            key={topic}
            onClick={() => { setSearchQuery(topic); handleDiscover(topic); }}
            className="px-2.5 py-1 rounded text-[10px] bg-secondary/30 text-muted-foreground hover:text-foreground border border-border/30 hover:border-border/60 transition-colors"
          >
            {topic}
          </button>
        ))}
      </div>

      {/* Add Bookmark Form */}
      {adding && (
        <div className="p-4 rounded-md bg-terminal-bg border border-neon-green/30 space-y-3 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-neon-green">Adicionar Recurso</h4>
            <button onClick={() => setAdding(false)} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
          </div>
          <input value={newBookmark.url} onChange={e => setNewBookmark({ ...newBookmark, url: e.target.value })} className="cyber-input w-full" placeholder="URL (https://...)" />
          <input value={newBookmark.title} onChange={e => setNewBookmark({ ...newBookmark, title: e.target.value })} className="cyber-input w-full" placeholder="Título" />
          <input value={newBookmark.description} onChange={e => setNewBookmark({ ...newBookmark, description: e.target.value })} className="cyber-input w-full" placeholder="Descrição" />
          <div className="flex gap-2">
            <select value={newBookmark.category} onChange={e => setNewBookmark({ ...newBookmark, category: e.target.value as Bookmark['category'] })} className="cyber-input flex-1">
              {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} onClick={() => setNewBookmark({ ...newBookmark, rating: n })} className={n <= newBookmark.rating ? 'text-neon-yellow' : 'text-muted-foreground/30'}>
                  <Star className="w-4 h-4" fill={n <= newBookmark.rating ? 'currentColor' : 'none'} />
                </button>
              ))}
            </div>
          </div>
          <Button onClick={handleSaveBookmark} className="w-full bg-neon-green/90 hover:bg-neon-green text-black text-sm">
            Salvar Recurso
          </Button>
        </div>
      )}

      {/* Search Results */}
      {searchResult && (
        <div className="p-4 rounded-md bg-terminal-bg border border-border overflow-auto max-h-[500px] scrollbar-thin animate-fade-in-up">
          <div className="prose prose-invert prose-sm max-w-none [&_code]:font-mono [&_code]:text-primary [&_strong]:text-neon-green [&_h2]:text-primary [&_h3]:text-primary [&_a]:text-primary">
            <Streamdown>{searchResult}</Streamdown>
          </div>
        </div>
      )}

      {/* Saved Bookmarks */}
      {bookmarks.length > 0 && (
        <div className="space-y-3 pt-3 border-t border-border/30">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-foreground">Recursos Salvos ({bookmarks.length})</h4>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button onClick={() => setFilterCat('all')} className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${filterCat === 'all' ? 'bg-primary/20 text-primary' : 'bg-secondary/30 text-muted-foreground'}`}>
              Todos
            </button>
            {CATEGORIES.map(c => (
              <button key={c.value} onClick={() => setFilterCat(c.value)} className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${filterCat === c.value ? 'bg-primary/20 text-primary' : 'bg-secondary/30 text-muted-foreground'}`}>
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid gap-2 max-h-[300px] overflow-y-auto scrollbar-thin pr-1">
            {filteredBookmarks.map(bm => (
              <div key={bm.id} className="flex items-start gap-3 p-3 rounded-md bg-secondary/20 border border-border/50 hover:bg-secondary/40 transition-colors group">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <a href={bm.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-foreground hover:text-primary transition-colors truncate">
                      {bm.title}
                    </a>
                    <ExternalLink className="w-3 h-3 text-muted-foreground/40 shrink-0" />
                  </div>
                  <p className="text-[10px] text-muted-foreground line-clamp-1 mt-0.5">{bm.description}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary/50 text-muted-foreground">
                      {CATEGORIES.find(c => c.value === bm.category)?.label || bm.category}
                    </span>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map(n => (
                        <button key={n} onClick={() => handleRating(bm, n)} className={`${n <= bm.rating ? 'text-neon-yellow' : 'text-muted-foreground/20'}`}>
                          <Star className="w-2.5 h-2.5" fill={n <= bm.rating ? 'currentColor' : 'none'} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <button onClick={() => handleDeleteBookmark(bm.id)} className="shrink-0 opacity-0 group-hover:opacity-100 text-muted-foreground/40 hover:text-destructive transition-all">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
