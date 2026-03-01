import { useState } from 'react';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import { callOpenRouter } from '@/lib/api';
import { saveAnalysis } from '@/lib/memory';
import { Button } from '@/components/ui/button';
import { Globe, Loader2, Sparkles, Save, Copy } from 'lucide-react';
import { Streamdown } from 'streamdown';
import { toast } from 'sonner';

const QUICK_TOPICS = [
  'Bitcoin preço previsão 2026',
  'Bitcoin ETF aprovação notícias',
  'Bitcoin halving impacto',
  'Bitcoin regulamentação Brasil',
  'Bitcoin vs Ethereum comparação',
  'Bitcoin baleias movimentação',
  'Bitcoin sentimento mercado hoje',
  'Bitcoin Lightning Network adoção',
];

export default function WebSocialSearch() {
  const { keys, hasOpenRouter } = useApiKeys();
  const [topic, setTopic] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (customTopic?: string) => {
    const query = customTopic || topic.trim();
    if (!hasOpenRouter) {
      toast.error('Configure sua chave do OpenRouter primeiro!');
      return;
    }
    if (!query) {
      toast.error('Digite um tópico para pesquisar.');
      return;
    }

    setLoading(true);
    setResult('');

    try {
      const prompt = `Pesquise na internet e nas redes sociais (Twitter/X, Reddit, fóruns) sobre o seguinte tópico relacionado a Bitcoin:

"${query}"

Forneça uma análise abrangente incluindo:

1. **Últimas Notícias**: As notícias mais recentes e relevantes encontradas na web.
2. **Sentimento nas Redes Sociais**: O que as pessoas estão dizendo no Twitter/X, Reddit e outras plataformas.
3. **Opiniões de Especialistas**: Citações ou perspectivas de analistas e influenciadores conhecidos.
4. **Dados de Mercado Relevantes**: Qualquer dado numérico ou estatística mencionada.
5. **Tendências Identificadas**: Padrões ou tendências emergentes no discurso sobre o tema.
6. **Fontes**: Liste as principais fontes consultadas com links quando disponíveis.

Responda em português do Brasil de forma detalhada e organizada.`;

      await callOpenRouter(keys.openRouter, [
        { role: 'system', content: 'Você é um pesquisador financeiro especializado em Bitcoin e criptomoedas. Use a busca web para encontrar as informações mais recentes e relevantes. Cite suas fontes. Responda em português do Brasil.' },
        { role: 'user', content: prompt },
      ], {
        online: true,
        model: 'google/gemini-2.0-flash-001',
        stream: true,
        onChunk: (text) => setResult(text),
      });
    } catch (err: any) {
      toast.error(err.message || 'Erro na pesquisa');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    await saveAnalysis({
      type: 'web',
      title: `Pesquisa Web: ${topic.slice(0, 60)} - ${new Date().toLocaleDateString('pt-BR')}`,
      content: result,
      inputData: topic,
      tags: ['web', 'social', 'pesquisa'],
    });
    toast.success('Pesquisa salva na memória!');
  };

  return (
    <div className="terminal-card p-5 space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-md bg-neon-green/15 flex items-center justify-center">
          <Globe className="w-4 h-4 text-neon-green" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Pesquisa Web e Social</h3>
          <p className="text-xs text-muted-foreground">Busca em tempo real na web e redes sociais</p>
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={topic}
          onChange={e => setTopic(e.target.value)}
          placeholder="Ex: Bitcoin halving impacto preço 2026"
          className="cyber-input flex-1"
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {QUICK_TOPICS.map(t => (
          <button
            key={t}
            onClick={() => { setTopic(t); handleSearch(t); }}
            className="px-2 py-1 text-[10px] rounded bg-secondary/30 text-muted-foreground hover:text-foreground border border-border/30 transition-colors"
          >
            {t}
          </button>
        ))}
      </div>

      <Button
        onClick={() => handleSearch()}
        disabled={loading || !hasOpenRouter}
        className="w-full bg-neon-green/90 hover:bg-neon-green text-black font-medium"
      >
        {loading ? (
          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Pesquisando na web...</>
        ) : (
          <><Sparkles className="w-4 h-4 mr-2" /> Pesquisar com IA</>
        )}
      </Button>

      {result && (
        <div className="mt-4 space-y-2 animate-fade-in-up">
          <div className="flex justify-end gap-2">
            <button onClick={handleSave} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-neon-green transition-colors">
              <Save className="w-3 h-3" /> Salvar
            </button>
            <button onClick={() => { navigator.clipboard.writeText(result); toast.success('Copiado!'); }} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
              <Copy className="w-3 h-3" /> Copiar
            </button>
          </div>
          <div className="p-4 rounded-md bg-terminal-bg border border-border overflow-auto max-h-[500px] scrollbar-thin">
            <div className="prose prose-invert prose-sm max-w-none font-sans [&_code]:font-mono [&_code]:text-primary [&_strong]:text-neon-green [&_h1]:text-primary [&_h2]:text-primary [&_h3]:text-primary [&_a]:text-primary">
              <Streamdown>{result}</Streamdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
