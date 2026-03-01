// ============================================================
// Self Evolution System - Auto-aprendizado e geração de novas versões
// O sistema aprende com cada uso, sugere melhorias, e gera
// uma nova versão HTML com as melhorias aplicadas
// Criado por Luiz Lopes
// ============================================================

import { useState, useEffect } from 'react';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import { callOpenRouter } from '@/lib/api';
import {
  getAllInsights,
  addInsight,
  updateInsightStatus,
  deleteInsight,
  clearAllInsights,
  getAllUsageMetrics,
  getAllEvolutionLogs,
  saveEvolutionLog,
  generateLearningReport,
  getVersionInfo,
  trackUsage,
  exportAllData,
  type LearningInsight,
  type UsageMetric,
  type EvolutionLog,
} from '@/lib/memory';
import { Button } from '@/components/ui/button';
import {
  Brain,
  Loader2,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Download,
  Trash2,
  RefreshCw,
  Lightbulb,
  BarChart3,
  History,
  Rocket,
  Eye,
  EyeOff,
  Plus,
  Zap,
  FileCode,
  Clock,
} from 'lucide-react';
import { Streamdown } from 'streamdown';
import { toast } from 'sonner';

type SubTab = 'dashboard' | 'insights' | 'generate' | 'history';

export default function SelfEvolution() {
  const { keys, hasOpenRouter } = useApiKeys();
  const [subTab, setSubTab] = useState<SubTab>('dashboard');
  const [insights, setInsights] = useState<LearningInsight[]>([]);
  const [metrics, setMetrics] = useState<UsageMetric[]>([]);
  const [evolutionLogs, setEvolutionLogs] = useState<EvolutionLog[]>([]);
  const [report, setReport] = useState<Awaited<ReturnType<typeof generateLearningReport>> | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState('');
  const [newInsightText, setNewInsightText] = useState('');
  const [showAddInsight, setShowAddInsight] = useState(false);

  const versionInfo = getVersionInfo();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ins, met, logs, rep] = await Promise.all([
        getAllInsights(),
        getAllUsageMetrics(),
        getAllEvolutionLogs(),
        generateLearningReport(),
      ]);
      setInsights(ins);
      setMetrics(met);
      setEvolutionLogs(logs);
      setReport(rep);
    } catch {
      // Silently handle
    }
  };

  // --- AI ANALYSIS OF USAGE ---
  const handleAiAnalysis = async () => {
    if (!hasOpenRouter) {
      toast.error('Configure sua chave do OpenRouter primeiro!');
      return;
    }

    setLoading(true);
    setAiAnalysis('');

    try {
      const rep = await generateLearningReport();
      const allData = await exportAllData();
      const dataPreview = allData.slice(0, 3000);

      const prompt = `Você é o sistema de auto-evolução do Bitcoin Analyzer Pro v${versionInfo.version}. Analise os dados de uso abaixo e gere um relatório detalhado de melhorias.

## Dados de Uso
- Funcionalidades mais usadas: ${rep.topFeatures.join(', ') || 'Nenhuma ainda'}
- Padrões de uso: ${rep.usagePatterns.join('; ') || 'Poucos dados'}
- Erros frequentes: ${rep.frequentErrors.join('; ') || 'Nenhum erro registrado'}
- Funcionalidades não utilizadas: ${rep.unusedFeatures.join(', ') || 'Todas utilizadas'}
- Insights coletados: ${rep.suggestedImprovements.join('; ') || 'Nenhum insight'}
- Resumo: ${rep.insightsSummary}

## Funcionalidades Atuais (v${versionInfo.version})
${versionInfo.features.map(f => `- ${f}`).join('\n')}

## Amostra de Dados
${dataPreview}

---

Gere um relatório completo com:

### 📊 Análise de Uso
Analise como o usuário está usando o app, quais features são favoritas, e quais estão sendo ignoradas.

### 🐛 Problemas Identificados
Liste bugs, erros recorrentes, ou problemas de UX que você identificou.

### 💡 Melhorias Sugeridas (Prioridade Alta)
Liste 5-10 melhorias concretas e específicas que podem ser implementadas, ordenadas por impacto. Para cada uma:
- **Melhoria**: Descrição clara
- **Impacto**: Alto/Médio/Baixo
- **Complexidade**: Simples/Moderada/Complexa
- **Justificativa**: Por que essa melhoria é importante

### 🚀 Novas Funcionalidades Sugeridas
Liste 3-5 novas funcionalidades que agregariam valor ao app.

### 🧠 Insights de Aprendizado
O que o sistema aprendeu sobre os padrões de uso do usuário.

### ⚡ Ação Recomendada
Recomende a próxima ação mais importante.

Responda em português do Brasil.`;

      await callOpenRouter(keys.openRouter, [
        { role: 'system', content: 'Você é o motor de auto-evolução de um app de análise de Bitcoin. Analise dados de uso e sugira melhorias concretas e implementáveis. Seja específico e prático. Responda em português do Brasil.' },
        { role: 'user', content: prompt },
      ], {
        model: 'google/gemini-2.0-flash-001',
        stream: true,
        onChunk: (text) => setAiAnalysis(text),
      });

      await trackUsage('evolution', 'ai_analysis');
    } catch (err: any) {
      toast.error(err.message || 'Erro na análise');
    } finally {
      setLoading(false);
    }
  };

  // --- GENERATE NEW VERSION ---
  const handleGenerateNewVersion = async () => {
    if (!hasOpenRouter) {
      toast.error('Configure sua chave do OpenRouter primeiro!');
      return;
    }

    setGenerating(true);
    setGenerationProgress('Coletando dados de aprendizado...');

    try {
      const rep = await generateLearningReport();
      const pendingInsights = insights.filter(i => i.status === 'new' || i.status === 'acknowledged');

      setGenerationProgress('Analisando melhorias pendentes...');

      // Step 1: Ask AI to create a detailed improvement plan
      const planPrompt = `Você é o sistema de auto-evolução do Bitcoin Analyzer Pro v${versionInfo.version}.

## Melhorias Pendentes
${pendingInsights.map(i => `- [${i.type}] ${i.description} (freq: ${i.frequency})`).join('\n') || 'Nenhuma melhoria pendente específica'}

## Padrões de Uso
${rep.usagePatterns.join('\n') || 'Poucos dados'}

## Erros Frequentes
${rep.frequentErrors.join('\n') || 'Nenhum'}

## Funcionalidades Atuais
${versionInfo.features.map(f => `- ${f}`).join('\n')}

IMPORTANTE: O app é um arquivo HTML/React sem backend que roda no navegador. 
Todas as melhorias devem ser compatíveis com essa arquitetura.

Gere um CHANGELOG detalhado para a próxima versão (v${getNextVersion()}) com:

1. **Melhorias aplicadas**: Lista exata do que será melhorado
2. **Novas funcionalidades**: O que será adicionado
3. **Correções**: Bugs ou problemas corrigidos
4. **Código de exemplo**: Para cada melhoria, forneça um trecho de código JavaScript/React que implementa a melhoria

REGRAS:
- NUNCA remova funcionalidades existentes
- NUNCA reduza funcionalidades
- Apenas ADICIONE e MELHORE
- Seja específico com código implementável

Responda em português do Brasil.`;

      setGenerationProgress('Gerando plano de melhorias com IA...');

      let improvementPlan = '';
      await callOpenRouter(keys.openRouter, [
        { role: 'system', content: 'Você é um engenheiro de software sênior especializado em React e aplicações frontend. Gere planos de melhoria detalhados e implementáveis. Responda em português do Brasil.' },
        { role: 'user', content: planPrompt },
      ], {
        model: 'google/gemini-2.0-flash-001',
        stream: true,
        onChunk: (text) => {
          improvementPlan = text;
          setGenerationProgress('Gerando plano de melhorias...');
        },
      });

      setGenerationProgress('Gerando arquivo HTML da nova versão...');

      // Step 2: Generate the actual HTML improvements as a downloadable enhancement script
      const codePrompt = `Com base no plano de melhorias abaixo, gere um arquivo HTML completo e standalone que:

1. É uma PÁGINA DE ATUALIZAÇÃO que o usuário pode abrir
2. Contém um script JavaScript que, quando executado:
   - Lê o localStorage e IndexedDB do Bitcoin Analyzer Pro
   - Aplica as melhorias listadas
   - Gera um novo arquivo HTML com as melhorias integradas
   - Oferece download automático do novo arquivo

## Plano de Melhorias
${improvementPlan.slice(0, 4000)}

## Versão Atual: v${versionInfo.version}
## Nova Versão: v${getNextVersion()}

GERE um arquivo HTML completo que:
- Tem visual cyberpunk dark (mesma identidade do app principal)
- Mostra o changelog das melhorias
- Tem um botão "Aplicar Melhorias e Baixar Nova Versão"
- Quando clicado, gera um arquivo JavaScript (.js) com patches que podem ser aplicados
- O arquivo de patches contém funções que adicionam novas funcionalidades ao app

O HTML deve começar com <!DOCTYPE html> e ser completamente funcional standalone.

IMPORTANTE: O HTML gerado deve ter no máximo 500 linhas e ser focado em:
1. Mostrar o changelog
2. Exportar os dados do usuário
3. Gerar um arquivo de patch com as melhorias

Responda APENAS com o código HTML, sem explicações antes ou depois.`;

      let generatedHTML = '';
      await callOpenRouter(keys.openRouter, [
        { role: 'system', content: 'Você é um gerador de código HTML/JavaScript. Gere APENAS código HTML válido e funcional, sem explicações. O código deve começar com <!DOCTYPE html> e terminar com </html>.' },
        { role: 'user', content: codePrompt },
      ], {
        model: 'google/gemini-2.0-flash-001',
        stream: true,
        onChunk: (text) => {
          generatedHTML = text;
          setGenerationProgress(`Gerando código... (${text.length} caracteres)`);
        },
      });

      // Clean up the HTML - extract just the HTML part
      let cleanHTML = generatedHTML;
      const htmlStart = cleanHTML.indexOf('<!DOCTYPE html>') !== -1
        ? cleanHTML.indexOf('<!DOCTYPE html>')
        : cleanHTML.indexOf('<!doctype html>') !== -1
        ? cleanHTML.indexOf('<!doctype html>')
        : cleanHTML.indexOf('<html');

      const htmlEnd = cleanHTML.lastIndexOf('</html>');

      if (htmlStart !== -1 && htmlEnd !== -1) {
        cleanHTML = cleanHTML.slice(htmlStart, htmlEnd + 7);
      }

      // If AI didn't generate valid HTML, create a wrapper
      if (!cleanHTML.includes('<!DOCTYPE html>') && !cleanHTML.includes('<!doctype html>') && !cleanHTML.includes('<html')) {
        cleanHTML = generateFallbackUpdateHTML(improvementPlan, getNextVersion());
      }

      setGenerationProgress('Preparando download...');

      // Download the generated HTML
      const blob = new Blob([cleanHTML], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BitcoinAnalyzerPro_v${getNextVersion()}_update.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // Also download the improvement plan as markdown
      const mdBlob = new Blob([`# Bitcoin Analyzer Pro - Changelog v${getNextVersion()}\n\n${improvementPlan}`], { type: 'text/markdown' });
      const mdUrl = URL.createObjectURL(mdBlob);
      const mdA = document.createElement('a');
      mdA.href = mdUrl;
      mdA.download = `CHANGELOG_v${getNextVersion()}.md`;
      document.body.appendChild(mdA);
      mdA.click();
      document.body.removeChild(mdA);
      URL.revokeObjectURL(mdUrl);

      // Save evolution log
      await saveEvolutionLog({
        version: getNextVersion(),
        previousVersion: versionInfo.version,
        improvements: pendingInsights.map(i => i.description),
        generatedAt: Date.now(),
        appliedInsights: pendingInsights.map(i => i.id),
        changelog: improvementPlan,
      });

      // Mark insights as applied
      for (const insight of pendingInsights) {
        await updateInsightStatus(insight.id, 'applied');
      }

      await trackUsage('evolution', 'generate_version');
      await loadData();

      setGenerationProgress('');
      toast.success(`Nova versão v${getNextVersion()} gerada com sucesso! Verifique seus downloads.`);
    } catch (err: any) {
      toast.error(err.message || 'Erro ao gerar nova versão');
      setGenerationProgress('');
    } finally {
      setGenerating(false);
    }
  };

  // --- ADD MANUAL INSIGHT ---
  const handleAddInsight = async () => {
    if (!newInsightText.trim()) return;
    await addInsight({
      type: 'feature_request',
      category: 'user_request',
      description: newInsightText.trim(),
      context: 'Adicionado manualmente pelo usuário',
    });
    setNewInsightText('');
    setShowAddInsight(false);
    await loadData();
    toast.success('Sugestão adicionada!');
  };

  // --- AI SUGGEST INSIGHTS ---
  const handleAiSuggestInsights = async () => {
    if (!hasOpenRouter) {
      toast.error('Configure sua chave do OpenRouter primeiro!');
      return;
    }

    setLoading(true);
    try {
      const rep = await generateLearningReport();

      const prompt = `Analise o uso do Bitcoin Analyzer Pro e sugira 5 melhorias específicas.

Dados:
- Features usadas: ${rep.topFeatures.join(', ') || 'Nenhuma'}
- Erros: ${rep.frequentErrors.join('; ') || 'Nenhum'}
- Não utilizadas: ${rep.unusedFeatures.join(', ') || 'Todas usadas'}
- Features atuais: ${versionInfo.features.join(', ')}

Responda em JSON array com exatamente 5 objetos:
[{"type":"improvement","category":"ux","description":"...","context":"..."}]

Tipos válidos: improvement, feature_request, error
Categorias: ux, performance, feature, integration, data

APENAS o JSON, sem markdown, sem explicações.`;

      const response = await callOpenRouter(keys.openRouter, [
        { role: 'system', content: 'Responda APENAS com JSON válido, sem markdown code blocks, sem explicações.' },
        { role: 'user', content: prompt },
      ], { model: 'google/gemini-2.0-flash-001' });

      // Parse JSON from response
      let jsonStr = response.trim();
      if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
      }

      const suggestions = JSON.parse(jsonStr);
      let added = 0;
      for (const s of suggestions) {
        if (s.description) {
          await addInsight({
            type: s.type || 'improvement',
            category: s.category || 'general',
            description: s.description,
            context: s.context || 'Sugerido pela IA',
          });
          added++;
        }
      }

      await loadData();
      toast.success(`${added} insights adicionados pela IA!`);
      await trackUsage('evolution', 'ai_suggest');
    } catch (err: any) {
      toast.error('Erro ao gerar sugestões: ' + (err.message || ''));
    } finally {
      setLoading(false);
    }
  };

  const getNextVersion = () => {
    const parts = versionInfo.version.split('.');
    const minor = parseInt(parts[1] || '0') + 1;
    return `${parts[0]}.${minor}`;
  };

  const newInsightsCount = insights.filter(i => i.status === 'new').length;
  const totalInteractions = metrics.reduce((sum, m) => sum + m.count, 0);
  const totalErrors = metrics.reduce((sum, m) => sum + m.errors, 0);

  return (
    <div className="terminal-card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-gradient-to-br from-neon-cyan/20 to-primary/20 flex items-center justify-center">
            <Brain className="w-4 h-4 text-neon-cyan" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Auto-Evolução</h3>
            <p className="text-xs text-muted-foreground">
              v{versionInfo.version} · O sistema aprende e evolui com cada uso
            </p>
          </div>
        </div>
        {newInsightsCount > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neon-yellow/15 border border-neon-yellow/30">
            <Lightbulb className="w-3 h-3 text-neon-yellow" />
            <span className="text-xs font-mono text-neon-yellow">{newInsightsCount} melhorias</span>
          </div>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-1 p-1 rounded-lg bg-secondary/30 border border-border/50">
        {([
          { id: 'dashboard' as SubTab, icon: BarChart3, label: 'Dashboard' },
          { id: 'insights' as SubTab, icon: Lightbulb, label: `Insights${newInsightsCount > 0 ? ` (${newInsightsCount})` : ''}` },
          { id: 'generate' as SubTab, icon: Rocket, label: 'Gerar Versão' },
          { id: 'history' as SubTab, icon: History, label: 'Histórico' },
        ]).map(tab => (
          <button
            key={tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
              subTab === tab.id
                ? 'bg-primary/20 text-primary border border-primary/20'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Dashboard */}
      {subTab === 'dashboard' && (
        <div className="space-y-4 animate-fade-in-up">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Interações', value: totalInteractions, icon: Zap, color: 'text-primary' },
              { label: 'Insights', value: insights.length, icon: Lightbulb, color: 'text-neon-yellow' },
              { label: 'Erros', value: totalErrors, icon: AlertTriangle, color: 'text-neon-red' },
              { label: 'Evoluções', value: evolutionLogs.length, icon: Rocket, color: 'text-neon-green' },
            ].map(s => (
              <div key={s.label} className="p-3 rounded-lg bg-secondary/20 border border-border/30 text-center">
                <s.icon className={`w-4 h-4 mx-auto mb-1 ${s.color}`} />
                <p className={`text-lg font-bold font-mono ${s.color}`}>{s.value}</p>
                <p className="text-[10px] text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Usage Report */}
          {report && (
            <div className="space-y-3">
              {report.topFeatures.length > 0 && (
                <div className="p-3 rounded-md bg-secondary/20 border border-border/30">
                  <p className="text-xs font-medium text-foreground mb-2 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-neon-green" /> Top Features
                  </p>
                  <div className="space-y-1">
                    {report.topFeatures.map((f, i) => (
                      <p key={i} className="text-xs text-muted-foreground font-mono">{i + 1}. {f}</p>
                    ))}
                  </div>
                </div>
              )}

              {report.unusedFeatures.length > 0 && (
                <div className="p-3 rounded-md bg-neon-yellow/5 border border-neon-yellow/20">
                  <p className="text-xs font-medium text-neon-yellow mb-2 flex items-center gap-1.5">
                    <EyeOff className="w-3.5 h-3.5" /> Features Não Utilizadas
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {report.unusedFeatures.map(f => (
                      <span key={f} className="px-2 py-0.5 rounded text-[10px] bg-neon-yellow/10 text-neon-yellow border border-neon-yellow/20">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {report.frequentErrors.length > 0 && (
                <div className="p-3 rounded-md bg-neon-red/5 border border-neon-red/20">
                  <p className="text-xs font-medium text-neon-red mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> Erros Frequentes
                  </p>
                  {report.frequentErrors.map((e, i) => (
                    <p key={i} className="text-xs text-muted-foreground font-mono">{e}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* AI Analysis Button */}
          <Button
            onClick={handleAiAnalysis}
            disabled={loading || !hasOpenRouter}
            className="w-full bg-gradient-to-r from-neon-cyan/80 to-primary/80 hover:from-neon-cyan hover:to-primary text-black font-medium"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analisando padrões de uso...</>
            ) : (
              <><Brain className="w-4 h-4 mr-2" /> Análise Completa com IA</>
            )}
          </Button>

          {aiAnalysis && (
            <div className="p-4 rounded-md bg-terminal-bg border border-border overflow-auto max-h-[500px] scrollbar-thin animate-fade-in-up">
              <div className="prose prose-invert prose-sm max-w-none font-sans [&_code]:font-mono [&_code]:text-primary [&_strong]:text-neon-green [&_h1]:text-primary [&_h2]:text-primary [&_h3]:text-primary [&_a]:text-primary">
                <Streamdown>{aiAnalysis}</Streamdown>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Insights */}
      {subTab === 'insights' && (
        <div className="space-y-3 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">{insights.length} insights coletados</p>
            <div className="flex gap-2">
              <button
                onClick={handleAiSuggestInsights}
                disabled={loading || !hasOpenRouter}
                className="flex items-center gap-1 px-2 py-1 rounded text-[10px] bg-primary/15 text-primary hover:bg-primary/25 transition-colors disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                IA Sugerir
              </button>
              <button
                onClick={() => setShowAddInsight(!showAddInsight)}
                className="flex items-center gap-1 px-2 py-1 rounded text-[10px] bg-neon-green/15 text-neon-green hover:bg-neon-green/25 transition-colors"
              >
                <Plus className="w-3 h-3" /> Adicionar
              </button>
              {insights.length > 0 && (
                <button
                  onClick={async () => { await clearAllInsights(); await loadData(); toast.success('Insights limpos'); }}
                  className="flex items-center gap-1 px-2 py-1 rounded text-[10px] text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-3 h-3" /> Limpar
                </button>
              )}
            </div>
          </div>

          {/* Add Insight Form */}
          {showAddInsight && (
            <div className="p-3 rounded-md bg-secondary/30 border border-border/50 space-y-2 animate-fade-in-up">
              <textarea
                value={newInsightText}
                onChange={e => setNewInsightText(e.target.value)}
                placeholder="Descreva uma melhoria, funcionalidade ou correção que você gostaria..."
                rows={3}
                className="cyber-input w-full resize-none"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowAddInsight(false)}>Cancelar</Button>
                <Button size="sm" onClick={handleAddInsight} disabled={!newInsightText.trim()}>
                  <Plus className="w-3 h-3 mr-1" /> Adicionar
                </Button>
              </div>
            </div>
          )}

          {/* Insights List */}
          {insights.length === 0 ? (
            <div className="text-center py-8">
              <Lightbulb className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">Nenhum insight ainda</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Use o app para coletar insights automaticamente, ou peça para a IA sugerir</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto scrollbar-thin">
              {insights.map(insight => (
                <div key={insight.id} className={`p-3 rounded-md border transition-colors ${
                  insight.status === 'new' ? 'bg-neon-yellow/5 border-neon-yellow/20' :
                  insight.status === 'applied' ? 'bg-neon-green/5 border-neon-green/20' :
                  insight.status === 'dismissed' ? 'bg-secondary/20 border-border/30 opacity-50' :
                  'bg-secondary/20 border-border/30'
                }`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${
                          insight.type === 'improvement' ? 'bg-primary/20 text-primary' :
                          insight.type === 'feature_request' ? 'bg-neon-green/20 text-neon-green' :
                          insight.type === 'error' ? 'bg-neon-red/20 text-neon-red' :
                          'bg-secondary/50 text-muted-foreground'
                        }`}>
                          {insight.type}
                        </span>
                        <span className="text-[9px] text-muted-foreground/50 font-mono">{insight.category}</span>
                        {insight.frequency > 1 && (
                          <span className="text-[9px] text-neon-yellow font-mono">×{insight.frequency}</span>
                        )}
                        <span className={`ml-auto px-1.5 py-0.5 rounded text-[9px] ${
                          insight.status === 'new' ? 'bg-neon-yellow/15 text-neon-yellow' :
                          insight.status === 'applied' ? 'bg-neon-green/15 text-neon-green' :
                          insight.status === 'dismissed' ? 'bg-muted text-muted-foreground' :
                          'bg-primary/15 text-primary'
                        }`}>
                          {insight.status === 'new' ? 'Novo' : insight.status === 'applied' ? 'Aplicado' : insight.status === 'dismissed' ? 'Descartado' : 'Reconhecido'}
                        </span>
                      </div>
                      <p className="text-xs text-foreground">{insight.description}</p>
                      <p className="text-[10px] text-muted-foreground/50 mt-1">{insight.context}</p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      {insight.status === 'new' && (
                        <button
                          onClick={async () => { await updateInsightStatus(insight.id, 'acknowledged'); await loadData(); }}
                          className="p-1 rounded hover:bg-primary/20 text-muted-foreground hover:text-primary transition-colors"
                          title="Reconhecer"
                        >
                          <Eye className="w-3 h-3" />
                        </button>
                      )}
                      {insight.status !== 'dismissed' && (
                        <button
                          onClick={async () => { await updateInsightStatus(insight.id, 'dismissed'); await loadData(); }}
                          className="p-1 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
                          title="Descartar"
                        >
                          <XCircle className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        onClick={async () => { await deleteInsight(insight.id); await loadData(); toast.success('Removido'); }}
                        className="p-1 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
                        title="Deletar"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Generate New Version */}
      {subTab === 'generate' && (
        <div className="space-y-4 animate-fade-in-up">
          <div className="p-4 rounded-lg bg-gradient-to-br from-neon-cyan/5 to-primary/5 border border-neon-cyan/20">
            <div className="flex items-center gap-3 mb-3">
              <Rocket className="w-5 h-5 text-neon-cyan" />
              <div>
                <h4 className="text-sm font-semibold text-foreground">Gerar Nova Versão</h4>
                <p className="text-[10px] text-muted-foreground">
                  A IA irá analisar seus insights e gerar uma versão melhorada
                </p>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Versão atual:</span>
                <span className="font-mono text-primary">v{versionInfo.version}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Próxima versão:</span>
                <span className="font-mono text-neon-green">v{getNextVersion()}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Insights pendentes:</span>
                <span className="font-mono text-neon-yellow">{insights.filter(i => i.status === 'new' || i.status === 'acknowledged').length}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Funcionalidades atuais:</span>
                <span className="font-mono text-foreground">{versionInfo.features.length}</span>
              </div>
            </div>

            <div className="p-3 rounded-md bg-terminal-bg border border-border/50 mb-4">
              <p className="text-[10px] font-mono text-muted-foreground mb-2">O que será gerado:</p>
              <ul className="space-y-1">
                <li className="text-xs text-foreground flex items-center gap-2">
                  <FileCode className="w-3 h-3 text-primary" />
                  BitcoinAnalyzerPro_v{getNextVersion()}_update.html
                </li>
                <li className="text-xs text-foreground flex items-center gap-2">
                  <FileCode className="w-3 h-3 text-neon-green" />
                  CHANGELOG_v{getNextVersion()}.md
                </li>
              </ul>
            </div>

            {generationProgress && (
              <div className="flex items-center gap-2 p-2 rounded-md bg-primary/10 border border-primary/20 mb-3 animate-pulse">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                <span className="text-xs text-primary font-mono">{generationProgress}</span>
              </div>
            )}

            <Button
              onClick={handleGenerateNewVersion}
              disabled={generating || !hasOpenRouter}
              className="w-full bg-gradient-to-r from-neon-cyan to-primary hover:from-neon-cyan/90 hover:to-primary/90 text-black font-semibold"
            >
              {generating ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Gerando nova versão...</>
              ) : (
                <><Rocket className="w-4 h-4 mr-2" /> Gerar v{getNextVersion()} com Melhorias</>
              )}
            </Button>
          </div>

          {/* How it works */}
          <div className="p-4 rounded-md bg-secondary/20 border border-border/30">
            <p className="text-xs font-medium text-foreground mb-3">Como funciona a Auto-Evolução:</p>
            <div className="space-y-3">
              {[
                { step: '1', title: 'Coleta', desc: 'O sistema coleta insights de cada análise, erro e interação automaticamente.' },
                { step: '2', title: 'Análise', desc: 'A IA analisa os padrões de uso e identifica oportunidades de melhoria.' },
                { step: '3', title: 'Sugestão', desc: 'Melhorias são listadas como insights que você pode revisar e priorizar.' },
                { step: '4', title: 'Geração', desc: 'A IA gera uma nova versão HTML com as melhorias aplicadas para download.' },
                { step: '5', title: 'Evolução', desc: 'O novo arquivo mantém TUDO existente e adiciona as melhorias. Nunca remove nada.' },
              ].map(s => (
                <div key={s.step} className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-primary">{s.step}</span>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-foreground">{s.title}</p>
                    <p className="text-[10px] text-muted-foreground">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Evolution History */}
      {subTab === 'history' && (
        <div className="space-y-3 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">{evolutionLogs.length} evoluções registradas</p>
            <button onClick={loadData} className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors">
              <RefreshCw className="w-3 h-3" /> Atualizar
            </button>
          </div>

          {evolutionLogs.length === 0 ? (
            <div className="text-center py-8">
              <History className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">Nenhuma evolução ainda</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Gere sua primeira versão melhorada na aba "Gerar Versão"</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-y-auto scrollbar-thin">
              {evolutionLogs.map(log => (
                <div key={log.id} className="p-4 rounded-md bg-secondary/20 border border-border/30">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Rocket className="w-4 h-4 text-neon-green" />
                      <span className="text-sm font-semibold text-foreground">v{log.version}</span>
                      <span className="text-[10px] text-muted-foreground">← v{log.previousVersion}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/60">
                      <Clock className="w-3 h-3" />
                      {new Date(log.generatedAt).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-mono text-muted-foreground">{log.improvements.length} melhorias aplicadas:</p>
                    {log.improvements.slice(0, 5).map((imp, i) => (
                      <p key={i} className="text-xs text-foreground/80 pl-3 border-l-2 border-neon-green/30">{imp}</p>
                    ))}
                    {log.improvements.length > 5 && (
                      <p className="text-[10px] text-muted-foreground/50 pl-3">+{log.improvements.length - 5} mais...</p>
                    )}
                  </div>
                  {log.changelog && (
                    <details className="mt-2">
                      <summary className="text-[10px] text-primary cursor-pointer hover:text-primary/80">Ver changelog completo</summary>
                      <div className="mt-2 p-2 rounded bg-terminal-bg border border-border/50 max-h-[200px] overflow-y-auto scrollbar-thin">
                        <div className="prose prose-invert prose-sm max-w-none text-xs">
                          <Streamdown>{log.changelog}</Streamdown>
                        </div>
                      </div>
                    </details>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Fallback HTML generator when AI doesn't produce valid HTML
function generateFallbackUpdateHTML(changelog: string, version: string): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bitcoin Analyzer Pro - Atualização v${version}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0a0e14; color: #c5cdd9; min-height: 100vh; padding: 2rem; }
    .container { max-width: 800px; margin: 0 auto; }
    h1 { color: #00e5ff; font-size: 1.8rem; margin-bottom: 0.5rem; }
    h2 { color: #00e5ff; font-size: 1.2rem; margin: 1.5rem 0 0.5rem; }
    .subtitle { color: #6b7280; font-size: 0.85rem; margin-bottom: 2rem; }
    .badge { display: inline-block; padding: 0.25rem 0.75rem; background: rgba(0,229,255,0.15); border: 1px solid rgba(0,229,255,0.3); border-radius: 999px; font-size: 0.75rem; color: #00e5ff; margin-bottom: 1rem; }
    .card { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem; }
    .changelog { white-space: pre-wrap; font-size: 0.85rem; line-height: 1.7; color: #9ca3af; }
    .btn { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1.5rem; background: linear-gradient(135deg, #00e5ff, #0066ff); color: #000; font-weight: 600; border: none; border-radius: 8px; cursor: pointer; font-size: 0.9rem; margin-top: 1rem; }
    .btn:hover { opacity: 0.9; }
    .info { font-size: 0.75rem; color: #6b7280; margin-top: 1rem; padding: 1rem; background: rgba(255,255,255,0.03); border-radius: 8px; }
    .footer { text-align: center; margin-top: 2rem; font-size: 0.75rem; color: #4b5563; }
  </style>
</head>
<body>
  <div class="container">
    <div class="badge">Atualização v${version}</div>
    <h1>Bitcoin Analyzer Pro</h1>
    <p class="subtitle">Changelog e melhorias geradas pelo sistema de Auto-Evolução · Por Luiz Lopes</p>
    
    <div class="card">
      <h2>📋 Changelog</h2>
      <div class="changelog">${changelog.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
    </div>

    <div class="card">
      <h2>📦 Exportar Dados</h2>
      <p style="font-size:0.85rem;color:#9ca3af;margin-bottom:1rem;">Exporte seus dados do Bitcoin Analyzer Pro para backup antes de atualizar.</p>
      <button class="btn" onclick="exportData()">💾 Exportar Dados (JSON)</button>
    </div>

    <div class="info">
      <strong>Como aplicar as melhorias:</strong><br>
      1. Exporte seus dados acima como backup<br>
      2. As melhorias descritas no changelog acima devem ser implementadas na próxima versão do app<br>
      3. Após atualizar, importe seus dados de volta no app<br>
      4. Todas as funcionalidades existentes serão mantidas
    </div>

    <div class="footer">
      Bitcoin Analyzer Pro v${version} · Gerado automaticamente pelo sistema de Auto-Evolução · Luiz Lopes
    </div>
  </div>

  <script>
    async function exportData() {
      try {
        const dbName = 'BitcoinAnalyzerPro';
        const request = indexedDB.open(dbName);
        request.onsuccess = function(event) {
          const db = event.target.result;
          const storeNames = Array.from(db.objectStoreNames);
          const exportObj = { version: '${version}', exportedAt: new Date().toISOString(), stores: {} };
          let completed = 0;
          
          if (storeNames.length === 0) {
            download(exportObj);
            return;
          }

          storeNames.forEach(function(storeName) {
            const tx = db.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const getAll = store.getAll();
            getAll.onsuccess = function() {
              exportObj.stores[storeName] = getAll.result;
              completed++;
              if (completed === storeNames.length) {
                download(exportObj);
              }
            };
          });
        };
        request.onerror = function() {
          alert('Erro ao acessar o banco de dados. Certifique-se de que o Bitcoin Analyzer Pro foi usado neste navegador.');
        };
      } catch(e) {
        alert('Erro: ' + e.message);
      }
    }

    function download(data) {
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bitcoin_analyzer_backup_v${version}.json';
      a.click();
      URL.revokeObjectURL(url);
      alert('Dados exportados com sucesso!');
    }
  </script>
</body>
</html>`;
}
