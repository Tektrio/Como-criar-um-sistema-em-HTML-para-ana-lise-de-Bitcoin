import { useState } from 'react';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import {
  getYouTubeChannel,
  getChannelVideos,
  getVideoTranscript,
  callOpenRouter,
  type YouTubeChannel,
  type YouTubeVideo,
} from '@/lib/api';
import { saveAnalysis } from '@/lib/memory';
import { Button } from '@/components/ui/button';
import { Tv, Loader2, Search, Sparkles, FileText, CheckCircle, XCircle, Clock, Save, Copy } from 'lucide-react';
import { Streamdown } from 'streamdown';
import { toast } from 'sonner';

interface VideoWithTranscript extends YouTubeVideo {
  transcript: string;
  transcriptStatus: 'pending' | 'loading' | 'done' | 'failed';
}

export default function ChannelAnalysis() {
  const { keys, hasOpenRouter, hasYouTube } = useApiKeys();
  const [channelInput, setChannelInput] = useState('');
  const [channel, setChannel] = useState<YouTubeChannel | null>(null);
  const [videos, setVideos] = useState<VideoWithTranscript[]>([]);
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedVideos, setSelectedVideos] = useState<Set<string>>(new Set());

  const handleFetchChannel = async () => {
    if (!hasYouTube) {
      toast.error('Configure sua chave da YouTube Data API primeiro!');
      return;
    }
    if (!channelInput.trim()) {
      toast.error('Insira o link, ID ou @ do canal.');
      return;
    }

    setLoading(true);
    setChannel(null);
    setVideos([]);
    setResult('');
    setSelectedVideos(new Set());

    try {
      const ch = await getYouTubeChannel(keys.youtube, channelInput);
      setChannel(ch);

      if (ch.uploadsPlaylistId) {
        const vids = await getChannelVideos(keys.youtube, ch.uploadsPlaylistId, 20);
        const videosWithTranscript: VideoWithTranscript[] = vids.map(v => ({
          ...v,
          transcript: '',
          transcriptStatus: 'pending' as const,
        }));
        setVideos(videosWithTranscript);
        // Select all by default
        setSelectedVideos(new Set(vids.map(v => v.id)));
        toast.success(`Canal "${ch.title}" carregado com ${vids.length} vídeos!`);
      }
    } catch (err: any) {
      toast.error(err.message || 'Erro ao buscar canal');
    } finally {
      setLoading(false);
    }
  };

  const toggleVideo = (id: string) => {
    setSelectedVideos(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleTranscribe = async () => {
    if (selectedVideos.size === 0) {
      toast.error('Selecione pelo menos um vídeo!');
      return;
    }

    setTranscribing(true);
    const selected = videos.filter(v => selectedVideos.has(v.id));

    for (const video of selected) {
      setVideos(prev =>
        prev.map(v => v.id === video.id ? { ...v, transcriptStatus: 'loading' } : v)
      );

      try {
        const transcript = await getVideoTranscript(video.id);
        setVideos(prev =>
          prev.map(v =>
            v.id === video.id
              ? { ...v, transcript, transcriptStatus: transcript ? 'done' : 'failed' }
              : v
          )
        );
      } catch {
        setVideos(prev =>
          prev.map(v => v.id === video.id ? { ...v, transcriptStatus: 'failed' } : v)
        );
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

    const selected = videos.filter(v => selectedVideos.has(v.id));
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
          content += `- **TRANSCRIÇÃO COMPLETA DO VÍDEO:**\n${v.transcript.slice(0, 5000)}\n`;
        } else {
          content += `- (Transcrição não disponível - analisar com base no título e descrição)\n`;
        }
        return content;
      }).join('\n---\n\n');

      const prompt = `Você é um analista financeiro sênior especializado em Bitcoin e criptomoedas. Analise DETALHADAMENTE os seguintes vídeos do canal "${channel?.title || 'YouTube'}" sobre Bitcoin.

DADOS DOS VÍDEOS:
${videoData}

Com base em TODOS os dados disponíveis (transcrições, títulos, descrições), forneça uma análise COMPLETA:

## 📺 Resumo do Canal
Descreva o perfil do canal e sua credibilidade.

## 📊 Análise Detalhada por Vídeo
Para cada vídeo com transcrição, extraia:
- Pontos-chave mencionados
- Dados numéricos e previsões citadas
- Sentimento (Bullish/Bearish/Neutro)
- Argumentos principais

## 🔍 Análise Consolidada
- Sentimento geral do canal
- Temas recorrentes
- Previsões de preço mencionadas
- Indicadores técnicos citados

## 📈 Previsão Baseada nos Dados
Com base nas informações extraídas dos vídeos, forneça:
- Cenário otimista com faixa de preço
- Cenário pessimista com faixa de preço
- Cenário mais provável
- Timeframe das previsões

## 🎯 Recomendações
Ações práticas para investidores baseadas na análise.

## ⚠️ Disclaimer
Aviso de que não é aconselhamento financeiro.

Responda em português do Brasil. Seja extremamente detalhado e use os dados das transcrições como base principal.`;

      await callOpenRouter(keys.openRouter, [
        { role: 'system', content: 'Você é um analista financeiro sênior com 20 anos de experiência em Bitcoin. Analise conteúdo de vídeos do YouTube usando transcrições completas como dados primários. Forneça análises detalhadas com previsões fundamentadas. Responda em português do Brasil.' },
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

  const transcribedCount = videos.filter(v => v.transcriptStatus === 'done').length;
  const failedCount = videos.filter(v => v.transcriptStatus === 'failed').length;

  return (
    <div className="terminal-card p-5 space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-md bg-neon-red/15 flex items-center justify-center">
          <Tv className="w-4 h-4 text-neon-red" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Análise de Canal YouTube</h3>
          <p className="text-xs text-muted-foreground">Adicione um canal e analise todos os vídeos com transcrição</p>
        </div>
      </div>

      {/* Channel Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={channelInput}
          onChange={e => setChannelInput(e.target.value)}
          placeholder="Cole o link do canal, @handle ou ID (ex: @CanalBitcoin)"
          className="cyber-input flex-1"
          onKeyDown={e => e.key === 'Enter' && handleFetchChannel()}
        />
        <Button onClick={handleFetchChannel} disabled={loading || !hasYouTube} variant="outline" className="border-border bg-secondary/50 hover:bg-secondary">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </Button>
      </div>

      {/* Channel Info */}
      {channel && (
        <div className="flex items-center gap-4 p-3 rounded-md bg-secondary/30 border border-border/50 animate-fade-in-up">
          <img src={channel.thumbnail} alt={channel.title} className="w-14 h-14 rounded-full object-cover" />
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-foreground truncate">{channel.title}</h4>
            <p className="text-xs text-muted-foreground line-clamp-1">{channel.description}</p>
            <div className="flex gap-4 mt-1 text-xs font-mono text-muted-foreground">
              <span>{parseInt(channel.subscriberCount).toLocaleString()} inscritos</span>
              <span>{parseInt(channel.videoCount).toLocaleString()} vídeos</span>
            </div>
          </div>
        </div>
      )}

      {/* Video List */}
      {videos.length > 0 && (
        <div className="space-y-3 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-foreground">
              {selectedVideos.size} de {videos.length} vídeos selecionados
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedVideos(new Set(videos.map(v => v.id)))}
                className="text-xs text-primary hover:underline"
              >
                Selecionar todos
              </button>
              <button
                onClick={() => setSelectedVideos(new Set())}
                className="text-xs text-muted-foreground hover:underline"
              >
                Limpar
              </button>
            </div>
          </div>

          <div className="grid gap-2 max-h-[350px] overflow-y-auto scrollbar-thin pr-1">
            {videos.map(video => (
              <div
                key={video.id}
                onClick={() => toggleVideo(video.id)}
                className={`flex gap-3 p-2 rounded-md transition-colors cursor-pointer ${
                  selectedVideos.has(video.id)
                    ? 'bg-primary/10 border border-primary/30'
                    : 'bg-secondary/20 border border-transparent hover:bg-secondary/40'
                }`}
              >
                <div className="relative shrink-0">
                  <img src={video.thumbnail} alt={video.title} className="w-28 h-16 object-cover rounded" />
                  <div className="absolute top-1 right-1">
                    {video.transcriptStatus === 'done' && <CheckCircle className="w-4 h-4 text-neon-green" />}
                    {video.transcriptStatus === 'failed' && <XCircle className="w-4 h-4 text-neon-red" />}
                    {video.transcriptStatus === 'loading' && <Loader2 className="w-4 h-4 text-primary animate-spin" />}
                    {video.transcriptStatus === 'pending' && selectedVideos.has(video.id) && <Clock className="w-4 h-4 text-muted-foreground" />}
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground line-clamp-2 leading-tight">{video.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(video.publishedAt).toLocaleDateString('pt-BR')}
                    {video.transcript && (
                      <span className="ml-2 text-neon-green">
                        ({video.transcript.split(' ').length} palavras transcritas)
                      </span>
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Status Bar */}
          {(transcribedCount > 0 || failedCount > 0) && (
            <div className="flex gap-4 text-xs font-mono px-2">
              <span className="text-neon-green">{transcribedCount} transcritos</span>
              {failedCount > 0 && <span className="text-neon-red">{failedCount} sem legenda</span>}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              onClick={handleTranscribe}
              disabled={transcribing || selectedVideos.size === 0}
              variant="outline"
              className="flex-1 border-primary/30 text-primary hover:bg-primary/10"
            >
              {transcribing ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Transcrevendo...</>
              ) : (
                <><FileText className="w-4 h-4 mr-2" /> Transcrever Selecionados</>
              )}
            </Button>
            <Button
              onClick={handleAnalyze}
              disabled={analyzing || !hasOpenRouter || selectedVideos.size === 0}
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

      {/* AI Analysis Result */}
      {result && (
        <div className="mt-4 space-y-2 animate-fade-in-up">
          <div className="flex justify-end gap-2">
            <button onClick={async () => {
              await saveAnalysis({
                type: 'channel',
                title: `Canal: ${channel?.title || 'YouTube'} - ${new Date().toLocaleDateString('pt-BR')}`,
                content: result,
                inputData: channel?.title,
                tags: ['youtube', 'canal', 'transcrição'],
              });
              toast.success('Análise do canal salva na memória!');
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
