import { useState } from 'react';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import { callOpenRouter } from '@/lib/api';
import { saveAnalysis } from '@/lib/memory';
import { Button } from '@/components/ui/button';
import { Zap, Loader2, Brain, TrendingUp, TrendingDown, Scale, AlertTriangle, Save, Copy } from 'lucide-react';
import { Streamdown } from 'streamdown';
import { toast } from 'sonner';

const TIMEFRAMES = [
  { label: '1 Semana', value: '1 semana' },
  { label: '1 Mês', value: '1 mês' },
  { label: '3 Meses', value: '3 meses' },
  { label: '6 Meses', value: '6 meses' },
  { label: '1 Ano', value: '1 ano' },
  { label: '2-5 Anos', value: '2 a 5 anos' },
];

const ANALYSIS_DEPTH = [
  { label: 'Rápida', value: 'quick', desc: 'Resumo em 2 min' },
  { label: 'Completa', value: 'full', desc: 'Análise detalhada' },
  { label: 'Profunda', value: 'deep', desc: 'Máximo detalhe' },
];

export default function FuturePredictions() {
  const { keys, hasOpenRouter } = useApiKeys();
  const [context, setContext] = useState('');
  const [timeframe, setTimeframe] = useState('3 meses');
  const [depth, setDepth] = useState('full');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!hasOpenRouter) {
      toast.error('Configure sua chave do OpenRouter primeiro!');
      return;
    }

    setLoading(true);
    setResult('');

    try {
      const extraContext = context.trim()
        ? `\n\nCONTEXTO ADICIONAL FORNECIDO PELO USUÁRIO (pode incluir transcrições de vídeos, análises anteriores, dados de canais do YouTube, etc.):\n${context}`
        : '';

      const depthInstruction = depth === 'quick'
        ? 'Seja conciso e direto, foque nos pontos principais.'
        : depth === 'deep'
        ? 'Seja extremamente detalhado. Inclua análise técnica (RSI, MACD, Bollinger Bands, médias móveis), análise on-chain (hash rate, endereços ativos, fluxo de exchanges), análise macroeconômica, e análise de sentimento. Cite dados específicos.'
        : 'Forneça uma análise equilibrada com bom nível de detalhe.';

      const prompt = `Você é um analista financeiro sênior especializado em Bitcoin e mercado de criptomoedas, com 20 anos de experiência. Com base nas informações mais recentes disponíveis na internet sobre Bitcoin, analise e gere uma lista detalhada de **possibilidades futuras** para o Bitcoin no timeframe de **${timeframe}**.

${depthInstruction}
${extraContext}

IMPORTANTE: Se o contexto adicional contém transcrições de vídeos do YouTube ou dados de análises anteriores, USE ESSES DADOS como base principal para suas previsões. Cite os vídeos e suas conclusões na análise.

Estruture sua resposta da seguinte forma:

## 📊 Cenário Atual do Bitcoin
Resuma o estado atual do Bitcoin (preço, tendência, eventos recentes, dados on-chain relevantes).

## 📈 Indicadores Técnicos Chave
Analise os principais indicadores técnicos atuais.

## 🟢 Cenários Bullish (Otimistas) - Timeframe: ${timeframe}
Liste 3-5 cenários positivos possíveis, cada um com:
- **Cenário**: Descrição detalhada
- **Probabilidade estimada**: Porcentagem (ex: 25%)
- **Catalisadores**: O que poderia desencadear
- **Faixa de preço potencial**: Estimativa específica
- **Sinais de confirmação**: O que observar para validar

## 🔴 Cenários Bearish (Pessimistas) - Timeframe: ${timeframe}
Liste 3-5 cenários negativos, com a mesma estrutura.

## ⚖️ Cenário Base (Mais Provável)
Descreva o cenário mais provável com probabilidade e faixa de preço.

## 🔗 Fatores Macro e On-Chain
Analise fatores macroeconômicos e dados on-chain relevantes.

${context.trim() ? '## 📺 Análise Baseada nos Dados Fornecidos\nAnalise como os dados dos vídeos/análises fornecidos se alinham ou divergem das suas previsões.\n' : ''}

## 🎯 Recomendações Práticas
Forneça recomendações para diferentes perfis de investidor (conservador, moderado, agressivo).

## ⚠️ Disclaimer
Aviso de que isso não é aconselhamento financeiro.

Responda em português do Brasil. Seja específico com números e datas.`;

      await callOpenRouter(keys.openRouter, [
        { role: 'system', content: 'Você é um analista financeiro sênior com 20 anos de experiência em mercados de criptomoedas. Forneça análises detalhadas e equilibradas. Use dados reais e atualizados da web. Quando dados de vídeos do YouTube ou análises anteriores forem fornecidos, use-os como base principal para suas previsões. Responda em português do Brasil.' },
        { role: 'user', content: prompt },
      ], {
        online: true,
        model: 'google/gemini-2.0-flash-001',
        stream: true,
        onChunk: (text) => setResult(text),
      });
    } catch (err: any) {
      toast.error(err.message || 'Erro ao gerar previsões');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="terminal-card p-5 space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-md bg-neon-yellow/15 flex items-center justify-center">
          <Zap className="w-4 h-4 text-neon-yellow" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Possibilidades Futuras</h3>
          <p className="text-xs text-muted-foreground">IA gera cenários futuros com dados em tempo real e análises de vídeos</p>
        </div>
      </div>

      {/* Timeframe Selection */}
      <div className="space-y-2">
        <label className="text-xs font-mono text-muted-foreground">Timeframe da Previsão</label>
        <div className="flex flex-wrap gap-2">
          {TIMEFRAMES.map(tf => (
            <button
              key={tf.value}
              onClick={() => setTimeframe(tf.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                timeframe === tf.value
                  ? 'bg-neon-yellow/20 text-neon-yellow border border-neon-yellow/30'
                  : 'bg-secondary/30 text-muted-foreground border border-border/50 hover:bg-secondary/50'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Depth Selection */}
      <div className="space-y-2">
        <label className="text-xs font-mono text-muted-foreground">Profundidade da Análise</label>
        <div className="flex gap-2">
          {ANALYSIS_DEPTH.map(d => (
            <button
              key={d.value}
              onClick={() => setDepth(d.value)}
              className={`flex-1 px-3 py-2 rounded-md text-center transition-colors ${
                depth === d.value
                  ? 'bg-primary/20 text-primary border border-primary/30'
                  : 'bg-secondary/30 text-muted-foreground border border-border/50 hover:bg-secondary/50'
              }`}
            >
              <p className="text-xs font-medium">{d.label}</p>
              <p className="text-[10px] text-muted-foreground">{d.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Context Input */}
      <div className="space-y-2">
        <label className="text-xs font-mono text-muted-foreground">
          Contexto Adicional (transcrições de vídeos, análises anteriores, etc.)
        </label>
        <textarea
          value={context}
          onChange={e => setContext(e.target.value)}
          placeholder="Cole aqui resultados de análises anteriores, transcrições de vídeos do YouTube, notícias específicas, ou qualquer informação que queira que a IA use como base para as previsões..."
          rows={4}
          className="cyber-input w-full resize-none"
        />
        {context.trim() && (
          <p className="text-[10px] text-neon-green font-mono">
            {context.split(' ').length} palavras de contexto adicionadas — a IA usará esses dados como base
          </p>
        )}
      </div>

      {/* Quick Context Buttons */}
      <div className="flex flex-wrap gap-2">
        <span className="text-[10px] text-muted-foreground/60 self-center">Dica:</span>
        <button
          onClick={() => setContext(prev => prev + '\nConsidere o próximo halving do Bitcoin e seu impacto histórico nos preços.')}
          className="px-2 py-1 text-[10px] rounded bg-secondary/30 text-muted-foreground hover:text-foreground border border-border/30 transition-colors"
        >
          + Halving
        </button>
        <button
          onClick={() => setContext(prev => prev + '\nConsidere o impacto da regulamentação global de criptomoedas.')}
          className="px-2 py-1 text-[10px] rounded bg-secondary/30 text-muted-foreground hover:text-foreground border border-border/30 transition-colors"
        >
          + Regulamentação
        </button>
        <button
          onClick={() => setContext(prev => prev + '\nConsidere a adoção institucional (ETFs, empresas comprando BTC).')}
          className="px-2 py-1 text-[10px] rounded bg-secondary/30 text-muted-foreground hover:text-foreground border border-border/30 transition-colors"
        >
          + Adoção Institucional
        </button>
        <button
          onClick={() => setContext(prev => prev + '\nConsidere o cenário macroeconômico global (inflação, taxas de juros, recessão).')}
          className="px-2 py-1 text-[10px] rounded bg-secondary/30 text-muted-foreground hover:text-foreground border border-border/30 transition-colors"
        >
          + Macro
        </button>
      </div>

      <Button
        onClick={handleGenerate}
        disabled={loading || !hasOpenRouter}
        className="w-full bg-neon-yellow/90 hover:bg-neon-yellow text-black font-medium"
      >
        {loading ? (
          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Gerando cenários...</>
        ) : (
          <><Brain className="w-4 h-4 mr-2" /> Gerar Possibilidades Futuras ({timeframe})</>
        )}
      </Button>

      {result && (
        <div className="mt-4 space-y-2 animate-fade-in-up">
          <div className="flex justify-end gap-2">
            <button onClick={async () => {
              await saveAnalysis({
                type: 'predictions',
                title: `Previsões ${timeframe} - ${new Date().toLocaleDateString('pt-BR')}`,
                content: result,
                inputData: context,
                tags: ['previsões', timeframe, depth],
              });
              toast.success('Previsão salva na memória!');
            }} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-neon-green transition-colors">
              <Save className="w-3 h-3" /> Salvar
            </button>
            <button onClick={() => { navigator.clipboard.writeText(result); toast.success('Copiado!'); }} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
              <Copy className="w-3 h-3" /> Copiar
            </button>
          </div>
          <div className="p-4 rounded-md bg-terminal-bg border border-border overflow-auto max-h-[700px] scrollbar-thin">
            <div className="prose prose-invert prose-sm max-w-none font-sans [&_code]:font-mono [&_code]:text-primary [&_strong]:text-neon-green [&_h1]:text-primary [&_h2]:text-primary [&_h3]:text-primary [&_a]:text-primary">
              <Streamdown>{result}</Streamdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
