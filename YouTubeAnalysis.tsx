import { useState } from 'react';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import { searchYouTube, callOpenRouter, getVideoTranscript, type YouTubeVideo } from '@/lib/api';
import { saveAnalysis } from '@/lib/memory';
import { Button } from '@/components/ui/button';
import { Youtube, Loader2, Search, Sparkles, FileText, CheckCircle, XCircle, Save, Copy } from 'lucide-react';
import { Streamdown } from 'streamdown';
import { toast } from 'sonner';

interface VideoWithTranscript extends YouTubeVideo {
  transcript: string;
  transcriptStatus: 'pending' | 'loading' | 'done' | 'failed';
  selected: boolean;
}

export default function YouTubeAnalysis() {
  const { keys, hasOpenRouter, hasYouTube } = useApiKeys();
  const [query, setQuery] = useState('Bitcoin análise previsão');
  const [videos, setVideos] = useState<VideoWithTranscript[]>([]);
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [transcribing, setTranscribing] = useState(false);

  const handleSearch = async () => {
    if (!hasYouTube) {
      toast.error('Configure sua chave da YouTube Data API primeiro!');
      return;
    }
    setLoading(true);
    setVideos([]);
    setResult('');
    try {
      const results = await searchYouTube(keys.youtube, query, 10);
      setVideos(results.map(v => ({
        ...v,
        transcript: '',
        transcriptStatus: 'pending' as const,
        selected: true,
      })));
      if (results.length === 0) toast.info('Nenhum vídeo encontrado.');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao buscar vídeos');
    } finally {
      setLoading(false);
    }
  };

  const toggleVideo = (id: string) => {
    setVideos(prev => prev.map(v => v.id === id ? { ...v, selected: !v.selected } : v));
  };

  const handleTranscribe = async () => {
    const selected = videos.filter(v => v.selected);
    if (selected.length === 0) {
      toast.error('Selecione pelo menos um vídeo!');
      return;
    }

    setTranscribing(true);

    for (const video of selected) {
      if (video.transcriptStatus === 'done') continue;

      setVideos(prev => prev.map(v => v.id === video.id ? { ...v, transcriptStatus: 'loading' } : v));

      try {
        const transcript = await getVideoTranscript(video.id);
        setVideos(prev => prev.map(v =>
          v.id === video.id
            ? { ...v, transcript, transcriptStatus: transcript ? 'done' : 'failed' }
            : v
        ));
      } catch {
        setVideos(prev => prev.map(v =>
          v.id === video.id ? { ...v, transcriptStatus: 'failed' } : v
        ));
      }
    }

    setTranscribing(false);
    toast.success('Transcrição concluída!');
  };

  const handleAnalyze = async () => {
    if (!hasOpenRouter) {
      toast.error('Configure sua chave do OpenRouter primeiro!');
      return;
    }
    const selected = videos.filter(v => v.selected);
    if (selected.length === 0) {
      toast.error('Selecione pelo menos um vídeo!');
      return;
    }

    setAnalyzing(true);
    setResult('');

    try {
      const videoData = selected.map((v, i) => {
        let content = `### Vídeo ${i + 1}: "${v.title}"\n`;
        content += `- Canal: ${v.channelTitle}\n`;
        content += `- Data: ${new Date(v.publishedAt).toLocaleDateString('pt-BR')}\n`;
        content += `- Descrição: ${v.description}\n`;
        if (v.transcript) {
          content += `- **TRANSCRIÇÃO COMPLETA:**\n${v.transcript.slice(0, 4000)}\n`;
        }
        return content;
      }).join('\n---\n\n');

      const hasTranscripts = selected.some(v => v.transcript);

      const prompt = `Você é um analista financeiro especializado em Bitcoin. Analise os seguintes vídeos do YouTube sobre Bitcoin e criptomoedas.

${hasTranscripts ? 'ATENÇÃO: Alguns vídeos possuem TRANSCRIÇÃO COMPLETA. Use essas transcrições como dados primários para sua análise. Extraia todos os dados, previsões, indicadores e argumentos mencionados.' : ''}

DADOS DOS VÍDEOS:
${videoData}

Forneça uma análise detalhada:

## 📺 Resumo das Perspectivas
Quais são as principais opiniões expressas nos vídeos?

## 📊 Dados e Previsões Extraídos
${hasTranscripts ? 'Extraia TODOS os dados numéricos, previsões de preço, indicadores técnicos e datas mencionados nas transcrições.' : 'Com base nos títulos e descrições, identifique as tendências.'}

## 🎯 Sentimento Geral
Os criadores estão mais bullish ou bearish? Quantifique.

## 🔄 Temas Recorrentes
Quais tópicos aparecem com mais frequência?

## 📈 Previsão Consolidada
Com base em TODOS os dados dos vídeos, qual a previsão consolidada para o Bitcoin?

## ⚠️ Credibilidade e Vieses
Avalie a diversidade de fontes e possíveis vieses.

## 💡 Insights para Investidores
O que um investidor deveria prestar atenção?

Responda em português do Brasil de forma detalhada.`;

      await callOpenRouter(keys.openRouter, [
        { role: 'system', content: 'Você é um analista financeiro expert em Bitcoin que analisa conteúdo de vídeos do YouTube usando transcrições completas como dados primários. Responda em português do Brasil.' },
        { role: 'user', content: prompt },
      ], {
        online: true,
        model: 'google/gemini-2.0-flash-001',
        stream: true,
        onChunk: (text) => setResult(text),
      });
    } catch (err: any) {
      toast.error(err.message || 'Erro ao analisar vídeos');
    } finally {
      setAnalyzing(false);
    }
  };

  const selectedCount = videos.filter(v => v.selected).length;
  const transcribedCount = videos.filter(v => v.transcriptStatus === 'done').length;

  return (
    <div className="terminal-card p-5 space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-md bg-neon-red/15 flex items-center justify-center">
          <Youtube className="w-4 h-4 text-neon-red" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Buscar e Analisar Vídeos</h3>
          <p className="text-xs text-muted-foreground">Busque vídeos, transcreva e analise com IA</p>
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Ex: Bitcoin previsão 2026, análise técnica BTC"
          className="cyber-input flex-1"
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <Button onClick={handleSearch} disabled={loading || !hasYouTube} variant="outline" className="border-border bg-secondary/50 hover:bg-secondary">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </Button>
      </div>

      {videos.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-mono text-muted-foreground">
              {selectedCount} selecionados · {transcribedCount} transcritos
            </p>
            <div className="flex gap-2">
              <button onClick={() => setVideos(prev => prev.map(v => ({ ...v, selected: true })))} className="text-xs text-primary hover:underline">Todos</button>
              <button onClick={() => setVideos(prev => prev.map(v => ({ ...v, selected: false })))} className="text-xs text-muted-foreground hover:underline">Nenhum</button>
            </div>
          </div>

          <div className="grid gap-2 max-h-[350px] overflow-y-auto scrollbar-thin pr-1">
            {videos.map(video => (
              <div
                key={video.id}
                onClick={() => toggleVideo(video.id)}
                className={`flex gap-3 p-2 rounded-md transition-colors cursor-pointer ${
                  video.selected
                    ? 'bg-primary/10 border border-primary/30'
                    : 'bg-secondary/20 border border-transparent hover:bg-secondary/40'
                }`}
              >
                <div className="relative shrink-0">
                  <img src={video.thumbnail} alt={video.title} className="w-28 h-16 object-cover rounded" />
                  <div className="absolute top-1 right-1">
                    {video.transcriptStatus === 'done' && <CheckCircle className="w-4 h-4 text-neon-green" />}
                    {video.transcriptStatus === 'failed' && <XCircle className="w-4 h-4 text-neon-red/60" />}
                    {video.transcriptStatus === 'loading' && <Loader2 className="w-4 h-4 text-primary animate-spin" />}
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground line-clamp-2 leading-tight">{video.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {video.channelTitle} · {new Date(video.publishedAt).toLocaleDateString('pt-BR')}
                    {video.transcript && (
                      <span className="ml-2 text-neon-green">({video.transcript.split(' ').length} palavras)</span>
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleTranscribe}
              disabled={transcribing || selectedCount === 0}
              variant="outline"
              className="flex-1 border-primary/30 text-primary hover:bg-primary/10"
            >
              {transcribing ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Transcrevendo...</>
              ) : (
                <><FileText className="w-4 h-4 mr-2" /> Transcrever</>
              )}
            </Button>
            <Button
              onClick={handleAnalyze}
              disabled={analyzing || !hasOpenRouter || selectedCount === 0}
              className="flex-1 bg-primary/90 hover:bg-primary text-primary-foreground"
            >
              {analyzing ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analisando...</>
              ) : (
                <><Sparkles className="w-4 h-4 mr-2" /> Analisar com IA</>
              )}
            </Button>
          </div>
        </div>
      )}

      {result && (
        <div className="mt-4 space-y-2 animate-fade-in-up">
          <div className="flex justify-end gap-2">
            <button onClick={async () => {
              await saveAnalysis({
                type: 'youtube',
                title: `Vídeos YouTube: ${query.slice(0, 40)} - ${new Date().toLocaleDateString('pt-BR')}`,
                content: result,
                inputData: query,
                tags: ['youtube', 'vídeos', 'transcrição'],
              });
              toast.success('Análise de vídeos salva na memória!');
            }} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-neon-green transition-colors">
              <Save className="w-3 h-3" /> Salvar
            </button>
            <button onClick={() => { navigator.clipboard.writeText(result); toast.success('Copiado!'); }} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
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
