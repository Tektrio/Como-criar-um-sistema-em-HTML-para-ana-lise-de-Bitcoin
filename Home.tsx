// ============================================================
// Design: Terminal Financeiro Cyberpunk
// Fundo escuro profundo, acentos neon (cyan, green, red, yellow)
// Tipografia: Space Grotesk (UI) + JetBrains Mono (dados)
// Criado por Luiz Lopes
// ============================================================

import { useState, useEffect, useCallback } from 'react';
import { Settings, Shield, Link2, Youtube, Globe, Zap, Wallet, Terminal, MessageSquare, Tv, BookOpen, Compass, Database, Info, Brain } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import SettingsPanel from '@/components/SettingsPanel';
import BitcoinTicker from '@/components/BitcoinTicker';
import PriceChart from '@/components/PriceChart';
import AnalyzeLinks from '@/components/AnalyzeLinks';
import YouTubeAnalysis from '@/components/YouTubeAnalysis';
import ChannelAnalysis from '@/components/ChannelAnalysis';
import WebSocialSearch from '@/components/WebSocialSearch';
import FuturePredictions from '@/components/FuturePredictions';
import BingXPanel from '@/components/BingXPanel';
import ChatAssistant from '@/components/ChatAssistant';
import SkillsManager from '@/components/SkillsManager';
import DiscoverResources from '@/components/DiscoverResources';
import AnalysisHistory from '@/components/AnalysisHistory';
import SelfEvolution from '@/components/SelfEvolution';
import { getStats, trackUsage, getAllInsights } from '@/lib/memory';
import { validateCurrentLicense, setupFileSystem, isFileSystemSetup } from '@/lib/license';

const HERO_BG = 'https://d2xsxph8kpxj0f.cloudfront.net/93191809/GeC2BJXpwszp3awfyEkNAG/hero-bg-hfJTsbnnGwXWepfakS5zXu.webp';
const BTC_NETWORK = 'https://d2xsxph8kpxj0f.cloudfront.net/93191809/GeC2BJXpwszp3awfyEkNAG/bitcoin-network-n9kfSBfv5jsnRNoso4FEvj.webp';

export default function Home() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { hasOpenRouter, hasYouTube, hasBingX } = useApiKeys();
  const [stats, setStats] = useState({ totalAnalyses: 0, totalChats: 0, totalSkills: 0, totalBookmarks: 0, favoriteAnalyses: 0, analysesByType: {} as Record<string, number> });
  const [pendingInsights, setPendingInsights] = useState(0);
  const [activeTab, setActiveTab] = useState('channel');
  const [licenseInfo, setLicenseInfo] = useState<{ plan?: string; daysRemaining?: number }>({});
  const [fsReady, setFsReady] = useState(false);

  const refreshStats = useCallback(async () => {
    try {
      const [s, insights] = await Promise.all([getStats(), getAllInsights()]);
      setStats(s);
      setPendingInsights(insights.filter(i => i.status === 'new').length);
    } catch {
      // silently handle
    }
  }, []);

  useEffect(() => {
    refreshStats();
    // License info
    const lic = validateCurrentLicense();
    if (lic.valid) setLicenseInfo({ plan: lic.plan, daysRemaining: lic.daysRemaining });
    setFsReady(isFileSystemSetup());
    const interval = setInterval(refreshStats, 30000);
    return () => clearInterval(interval);
  }, [refreshStats]);

  // Track tab changes
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    trackUsage(value, 'tab_open').catch(() => {});
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-primary/20 flex items-center justify-center">
              <Terminal className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground tracking-tight">Bitcoin Analyzer Pro</h1>
              <p className="text-[10px] font-mono text-muted-foreground">POR LUIZ LOPES · v3.1 · FRONTEND-ONLY</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-xs font-mono">
              <StatusDot active={hasOpenRouter} label="OpenRouter" />
              <StatusDot active={hasYouTube} label="YouTube" />
              <StatusDot active={hasBingX} label="BingX" />
              <span className="text-muted-foreground/40">|</span>
              <span className="text-muted-foreground/60">{stats.totalAnalyses} análises</span>
              <span className="text-muted-foreground/60">{stats.totalSkills} skills</span>
              {licenseInfo.plan && (
                <span className="text-neon-green">Plano {licenseInfo.plan === '7D' ? '7D' : licenseInfo.plan === '1M' ? '1M' : '1A'} · {licenseInfo.daysRemaining}d</span>
              )}
              {pendingInsights > 0 && (
                <span className="text-neon-yellow animate-pulse">{pendingInsights} melhorias</span>
              )}
            </div>
            <button
              onClick={() => setSettingsOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors border border-border/50"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Config</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/30">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: `url(${HERO_BG})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />
        <div className="relative container py-10 sm:py-14">
          <div className="flex flex-col lg:flex-row items-center gap-8">
            <div className="flex-1 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-mono text-primary">
                <span className="pulse-dot bg-primary" />
                Sistema de Análise com IA · Auto-Evolução · Memória Persistente
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground leading-tight">
                Análise Inteligente de{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-neon-green to-neon-cyan">
                  Bitcoin
                </span>
              </h2>
              <p className="text-muted-foreground max-w-xl leading-relaxed">
                Agregue dados de múltiplas fontes, analise com IA, transcreva vídeos do YouTube, gerencie skills personalizadas e descubra os melhores recursos. O sistema aprende com cada uso e evolui automaticamente.
              </p>
              <p className="text-xs text-muted-foreground/60 font-mono">
                Desenvolvido por <span className="text-primary">Luiz Lopes</span>
              </p>

              {/* Quick Stats */}
              <div className="flex flex-wrap gap-3 pt-2">
                {[
                  { label: 'Análises', value: stats.totalAnalyses, color: 'text-primary' },
                  { label: 'Skills', value: stats.totalSkills, color: 'text-neon-cyan' },
                  { label: 'Recursos', value: stats.totalBookmarks, color: 'text-neon-green' },
                  { label: 'Favoritos', value: stats.favoriteAnalyses, color: 'text-neon-yellow' },
                ].map(s => (
                  <div key={s.label} className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary/30 border border-border/30">
                    <span className={`text-sm font-bold font-mono ${s.color}`}>{s.value}</span>
                    <span className="text-[10px] text-muted-foreground">{s.label}</span>
                  </div>
                ))}
              </div>

              {/* Pending Improvements Notification */}
              {pendingInsights > 0 && (
                <button
                  onClick={() => { setActiveTab('evolution'); }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-neon-yellow/10 border border-neon-yellow/30 text-neon-yellow text-xs font-medium hover:bg-neon-yellow/20 transition-colors animate-pulse"
                >
                  <Brain className="w-4 h-4" />
                  {pendingInsights} melhoria{pendingInsights > 1 ? 's' : ''} sugerida{pendingInsights > 1 ? 's' : ''} pelo sistema
                </button>
              )}

              {!hasOpenRouter && (
                <button
                  onClick={() => setSettingsOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  <Shield className="w-4 h-4" />
                  Configurar Chaves de API para Começar
                </button>
              )}
            </div>
            <div className="w-44 h-44 lg:w-52 lg:h-52 shrink-0 rounded-2xl overflow-hidden border border-primary/20 glow-cyan">
              <img src={BTC_NETWORK} alt="Bitcoin Network" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Bitcoin Ticker + Chart */}
      <section className="container py-6 space-y-4">
        <BitcoinTicker />
        <PriceChart />
      </section>

      {/* Main Analysis Tabs */}
      <section className="container pb-12">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
          <TabsList className="bg-secondary/30 border border-border/50 p-1 h-auto flex-wrap gap-0.5">
            <TabsTrigger value="channel" className="data-[state=active]:bg-neon-red/20 data-[state=active]:text-neon-red gap-1.5 text-xs sm:text-sm">
              <Tv className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Canal</span> YT
            </TabsTrigger>
            <TabsTrigger value="links" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary gap-1.5 text-xs sm:text-sm">
              <Link2 className="w-3.5 h-3.5" />
              Links
            </TabsTrigger>
            <TabsTrigger value="youtube" className="data-[state=active]:bg-neon-red/20 data-[state=active]:text-neon-red gap-1.5 text-xs sm:text-sm">
              <Youtube className="w-3.5 h-3.5" />
              Vídeos
            </TabsTrigger>
            <TabsTrigger value="web" className="data-[state=active]:bg-neon-green/20 data-[state=active]:text-neon-green gap-1.5 text-xs sm:text-sm">
              <Globe className="w-3.5 h-3.5" />
              Web
            </TabsTrigger>
            <TabsTrigger value="future" className="data-[state=active]:bg-neon-yellow/20 data-[state=active]:text-neon-yellow gap-1.5 text-xs sm:text-sm">
              <Zap className="w-3.5 h-3.5" />
              Futuro
            </TabsTrigger>
            <TabsTrigger value="skills" className="data-[state=active]:bg-neon-cyan/20 data-[state=active]:text-neon-cyan gap-1.5 text-xs sm:text-sm">
              <BookOpen className="w-3.5 h-3.5" />
              Skills
            </TabsTrigger>
            <TabsTrigger value="discover" className="data-[state=active]:bg-neon-green/20 data-[state=active]:text-neon-green gap-1.5 text-xs sm:text-sm">
              <Compass className="w-3.5 h-3.5" />
              Descobrir
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-neon-cyan/20 data-[state=active]:text-neon-cyan gap-1.5 text-xs sm:text-sm">
              <Database className="w-3.5 h-3.5" />
              Memória
            </TabsTrigger>
            <TabsTrigger value="evolution" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-neon-cyan/20 data-[state=active]:to-primary/20 data-[state=active]:text-neon-cyan gap-1.5 text-xs sm:text-sm relative">
              <Brain className="w-3.5 h-3.5" />
              Evolução
              {pendingInsights > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-neon-yellow text-black text-[9px] font-bold flex items-center justify-center">
                  {pendingInsights > 9 ? '9+' : pendingInsights}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="bingx" className="data-[state=active]:bg-neon-cyan/20 data-[state=active]:text-neon-cyan gap-1.5 text-xs sm:text-sm">
              <Wallet className="w-3.5 h-3.5" />
              BingX
            </TabsTrigger>
            <TabsTrigger value="chat" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary gap-1.5 text-xs sm:text-sm">
              <MessageSquare className="w-3.5 h-3.5" />
              Chat
            </TabsTrigger>
          </TabsList>

          <TabsContent value="channel" className="mt-4"><ChannelAnalysis /></TabsContent>
          <TabsContent value="links" className="mt-4"><AnalyzeLinks /></TabsContent>
          <TabsContent value="youtube" className="mt-4"><YouTubeAnalysis /></TabsContent>
          <TabsContent value="web" className="mt-4"><WebSocialSearch /></TabsContent>
          <TabsContent value="future" className="mt-4"><FuturePredictions /></TabsContent>
          <TabsContent value="skills" className="mt-4"><SkillsManager /></TabsContent>
          <TabsContent value="discover" className="mt-4"><DiscoverResources /></TabsContent>
          <TabsContent value="history" className="mt-4"><AnalysisHistory /></TabsContent>
          <TabsContent value="evolution" className="mt-4"><SelfEvolution /></TabsContent>
          <TabsContent value="bingx" className="mt-4"><BingXPanel /></TabsContent>
          <TabsContent value="chat" className="mt-4"><ChatAssistant /></TabsContent>
        </Tabs>
      </section>

      {/* Features Info */}
      <section className="container pb-8">
        <div className="terminal-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <Info className="w-5 h-5 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Funcionalidades do Bitcoin Analyzer Pro</h3>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { icon: '🔗', title: 'Análise de Links', desc: 'Analise artigos e URLs sobre Bitcoin com IA' },
              { icon: '📺', title: 'Canal YouTube', desc: 'Carregue canais inteiros e transcreva vídeos' },
              { icon: '🔍', title: 'Buscar Vídeos', desc: 'Busque e analise vídeos com transcrição' },
              { icon: '🌐', title: 'Web & Social', desc: 'Pesquise na web e redes sociais em tempo real' },
              { icon: '⚡', title: 'Previsões Futuras', desc: 'Cenários bullish/bearish com timeframes' },
              { icon: '🧠', title: 'Skills da IA', desc: '8+ skills especializadas, crie as suas' },
              { icon: '🧭', title: 'Descobrir Recursos', desc: 'Encontre os melhores sites e ferramentas' },
              { icon: '💾', title: 'Memória Persistente', desc: 'Histórico salvo em IndexedDB, export/import' },
              { icon: '🧬', title: 'Auto-Evolução', desc: 'O sistema aprende e gera novas versões melhoradas' },
              { icon: '💱', title: 'BingX Exchange', desc: 'Dados da sua conta BingX via API' },
              { icon: '💬', title: 'Chat com IA', desc: 'Converse livremente sobre Bitcoin' },
              { icon: '📊', title: 'Preço em Tempo Real', desc: 'Ticker e gráfico via CoinGecko' },
              { icon: '🔒', title: '100% Privado', desc: 'Chaves ficam no seu navegador, sem backend' },
              { icon: '📦', title: 'Export/Import', desc: 'Exporte e importe todos os dados em JSON' },
            ].map(f => (
              <div key={f.title} className="flex gap-3 p-3 rounded-md bg-secondary/20 border border-border/30">
                <span className="text-lg">{f.icon}</span>
                <div>
                  <p className="text-xs font-medium text-foreground">{f.title}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 py-6">
        <div className="container text-center">
          <p className="text-xs font-mono text-muted-foreground">
            Bitcoin Analyzer Pro · Criado por <span className="text-primary">Luiz Lopes</span> · v3.1 · Frontend-Only · Auto-Evolução
          </p>
          <p className="text-[10px] text-muted-foreground/50 mt-1">
            Suas chaves nunca saem do seu navegador · Memória via IndexedDB · Powered by OpenRouter · CoinGecko · YouTube Data API · BingX API
          </p>
        </div>
      </footer>

      {/* Settings Modal */}
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

function StatusDot({ active, label }: { active: boolean; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-neon-green pulse-dot' : 'bg-muted-foreground/30'}`} />
      <span className={active ? 'text-foreground' : 'text-muted-foreground/50'}>{label}</span>
    </div>
  );
}
