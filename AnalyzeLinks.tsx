import { useState } from 'react';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import { callOpenRouter } from '@/lib/api';
import { saveAnalysis } from '@/lib/memory';
import { Button } from '@/components/ui/button';
import { Link2, Loader2, Sparkles, Copy, Download, Save } from 'lucide-react';
import { Streamdown } from 'streamdown';
import { toast } from 'sonner';

const EXAMPLE_URLS = [
  'https://www.coindesk.com',
  'https://cointelegraph.com',
  'https://bitcoin.org',
];

export default function AnalyzeLinks() {
  const { keys, hasOpenRouter } = useApiKeys();
  const [urls, setUrls] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!hasOpenRouter) {
      toast.error('Configure sua chave do OpenRouter primeiro!');
      return;
    }
    const urlList = urls.split('\n').map(u => u.trim()).filter(Boolean);
    if (urlList.length === 0) {
      toast.error('Insira pelo menos um URL para analisar.');
      return;
    }

    setLoading(true);
    setResult('');

    try {
      const isYouTubeUrl = (url: string) => url.includes('youtube.com') || url.includes('youtu.be');
      const hasYouTube = urlList.some(isYouTubeUrl);

      const prompt = `Você é um analista financeiro sênior especializado em Bitcoin e criptomoedas. Analise DETALHADAMENTE os seguintes links/URLs sobre Bitcoin. Para cada link, acesse o conteúdo completo e extraia:

1. **Resumo Completo** do conteúdo principal (não apenas um parágrafo, mas todos os pontos importantes)
2. **Sentimento** (Bullish/Bearish/Neutro) com justificativa
3. **Pontos-chave** relevantes para investidores
4. **Dados/Números** mencionados (preços, percentuais, datas, indicadores)
5. **Previsões** mencionadas (se houver)
6. **Credibilidade da Fonte** (avalie o site/canal)
${hasYouTube ? '7. **Para vídeos do YouTube**: Analise o conteúdo do vídeo com base em todas as informações disponíveis (título, descrição, comentários, transcrição se disponível)' : ''}

URLs para analisar:
${urlList.map((u, i) => `${i + 1}. ${u}`).join('\n')}

Ao final, forneça:

## 📊 Análise Consolidada
- Sentimento geral ponderado
- Consenso entre as fontes
- Divergências encontradas
- Dados mais relevantes

## 📈 Previsão Baseada nas Fontes
- Faixa de preço sugerida pelas fontes
- Timeframe das previsões
- Nível de confiança

## 🎯 Recomendações
- Ações práticas para investidores

## ⚠️ Disclaimer
Aviso de que não é aconselhamento financeiro.

Responda em português do Brasil. Seja extremamente detalhado.`;

      await callOpenRouter(keys.openRouter, [
        { role: 'system', content: 'Você é um analista financeiro expert em Bitcoin. Analise conteúdos web de forma profunda e detalhada, extraindo todos os dados relevantes. Responda em português do Brasil.' },
        { role: 'user', content: prompt },
      ], {
        online: true,
        model: 'google/gemini-2.0-flash-001',
        stream: true,
        onChunk: (text) => setResult(text),
      });
    } catch (err: any) {
      toast.error(err.message || 'Erro ao analisar links');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToMemory = async () => {
    if (!result) return;
    const urlList = urls.split('\n').filter(Boolean);
    await saveAnalysis({
      type: 'links',
      title: `Análise de ${urlList.length} link(s) - ${new Date().toLocaleDateString('pt-BR')}`,
      content: result,
      inputData: urls,
      tags: ['links', 'análise'],
    });
    toast.success('Análise salva na memória!');
  };

  const handleCopyResult = () => {
    navigator.clipboard.writeText(result);
    toast.success('Resultado copiado!');
  };

  return (
    <div className="terminal-card p-5 space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-md bg-primary/15 flex items-center justify-center">
          <Link2 className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Analisar Links</h3>
          <p className="text-xs text-muted-foreground">Cole URLs de artigos, análises ou vídeos do YouTube sobre Bitcoin</p>
        </div>
      </div>

      <textarea
        value={urls}
        onChange={e => setUrls(e.target.value)}
        placeholder={"Cole URLs (um por linha):\nhttps://exemplo.com/analise-bitcoin\nhttps://youtube.com/watch?v=...\nhttps://cointelegraph.com/news/..."}
        rows={5}
        className="cyber-input w-full resize-none"
      />

      <div className="flex flex-wrap gap-2">
        <span className="text-[10px] text-muted-foreground/60 self-center">Sugestões:</span>
        {EXAMPLE_URLS.map(url => (
          <button
            key={url}
            onClick={() => setUrls(prev => prev ? `${prev}\n${url}` : url)}
            className="px-2 py-1 text-[10px] rounded bg-secondary/30 text-muted-foreground hover:text-foreground border border-border/30 transition-colors truncate max-w-[200px]"
          >
            {url.replace('https://', '').replace('www.', '')}
          </button>
        ))}
      </div>

      <Button
        onClick={handleAnalyze}
        disabled={loading || !hasOpenRouter}
        className="w-full bg-primary/90 hover:bg-primary text-primary-foreground"
      >
        {loading ? (
          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analisando links...</>
        ) : (
          <><Sparkles className="w-4 h-4 mr-2" /> Analisar com IA</>
        )}
      </Button>

      {result && (
        <div className="mt-4 space-y-2 animate-fade-in-up">
          <div className="flex justify-end gap-2">
            <button onClick={handleSaveToMemory} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-neon-green transition-colors">
              <Save className="w-3 h-3" /> Salvar
            </button>
            <button onClick={handleCopyResult} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
              <Copy className="w-3 h-3" /> Copiar
            </button>
          </div>
          <div className="p-4 rounded-md bg-terminal-bg border border-border overflow-auto max-h-[600px] scrollbar-thin">
            <div className="prose prose-invert prose-sm max-w-none font-sans [&_code]:font-mono [&_code]:text-primary [&_strong]:text-neon-green [&_h1]:text-primary [&_h2]:text-primary [&_h3]:text-primary [&_a]:text-primary">
              <Streamdown>{result}</Streamdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
